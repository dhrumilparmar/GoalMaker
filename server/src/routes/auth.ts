import { Router, type Request, type Response, type NextFunction } from "express";
import { UserModel } from "../models/User.js";
import { SessionModel } from "../models/Session.js";
import { PasswordResetTokenModel } from "../models/PasswordResetToken.js";
import { getAuthConfig } from "../config/auth.js";
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validation/authSchemas.js";
import {
  hashPassword,
  verifyPasswordConstantTime,
  generateOpaqueToken,
  hashOpaqueToken,
  signAccessToken,
  setAuthCookies,
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
} from "../services/tokenService.js";
import {
  createMongoRateLimiter,
  getClientIp,
  issueCsrfCookie,
  sanitizeRedirectPath,
} from "../middleware/security.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { sendPasswordResetEmail } from "../services/mailer.js";

export const authRouter = Router();

const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const ACCOUNT_LOCK_DURATION_MS = 15 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;

// Rate limiters (Phase 2): IP-based and account-identifier-based to resist IP rotation.
const signupIpLimiter = createMongoRateLimiter({
  prefix: "signup-ip",
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  keyExtractor: (req) => getClientIp(req),
});

const loginIpLimiter = createMongoRateLimiter({
  prefix: "login-ip",
  windowMs: 15 * 60 * 1000,
  maxAttempts: 20,
  keyExtractor: (req) => getClientIp(req),
});

const loginAccountLimiter = createMongoRateLimiter({
  prefix: "login-acct",
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  keyExtractor: (req) =>
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : null,
});

const forgotIpLimiter = createMongoRateLimiter({
  prefix: "forgot-ip",
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  keyExtractor: (req) => getClientIp(req),
});

const forgotAccountLimiter = createMongoRateLimiter({
  prefix: "forgot-acct",
  windowMs: 15 * 60 * 1000,
  maxAttempts: 5,
  keyExtractor: (req) =>
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : null,
});

/**
 * GET /api/auth/csrf
 * Issues a fresh CSPRNG CSRF cookie so the SPA can attach X-CSRF-Token on state-changing requests.
 */
authRouter.get("/csrf", (_req: Request, res: Response) => {
  const csrfToken = issueCsrfCookie(res);
  res.json({ csrfToken });
});

/**
 * POST /api/auth/signup
 * Phase 1: Server-side validation, bcrypt (12 rounds), CSPRNG refresh session, HttpOnly cookies.
 */
authRouter.post("/signup", signupIpLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = signupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || "Invalid signup details",
        details: parsed.error.flatten(),
      });
      return;
    }

    const { username, email, password } = parsed.data;
    const existing = await UserModel.findOne({ email }).select("_id");
    if (existing) {
      console.warn("[auth-signup] conflict: existing_email");
      // Generic message prevents attackers from enumerating registered email addresses.
      res.status(409).json({
        error: "Unable to complete registration. Please check your details or log in.",
      });
      return;
    }

    const passwordHash = await hashPassword(password);
    let user;
    try {
      user = await UserModel.create({
        username,
        email,
        passwordHash,
      });
    } catch (err: unknown) {
      // Handle concurrent duplicate signup race condition (MongoDB E11000).
      if (typeof err === "object" && err !== null && "code" in err && (err as { code: number }).code === 11000) {
        const keyPattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern;
        const fields = keyPattern && typeof keyPattern === "object" ? Object.keys(keyPattern) : ["unknown"];
        // Log only field names (never keyValue, email, username, or password) to aid debugging safely.
        console.warn("[auth-signup] conflict: duplicate_key", { fields });
        res.status(409).json({
          error: "Unable to complete registration. Please check your details or log in.",
        });
        return;
      }
      throw err;
    }

    const { refreshTokenTtlMs } = getAuthConfig();
    const rawRefreshToken = generateOpaqueToken(32);
    const familyId = generateOpaqueToken(16);

    await SessionModel.create({
      userId: user._id,
      tokenHash: hashOpaqueToken(rawRefreshToken),
      familyId,
      userAgent: (req.get("user-agent") || "unknown").slice(0, 256),
      ip: getClientIp(req),
      expiresAt: new Date(Date.now() + refreshTokenTtlMs),
    });

    const accessToken = signAccessToken(String(user._id), user.tokenVersion);
    setAuthCookies(res, accessToken, rawRefreshToken);
    issueCsrfCookie(res);

    res.status(201).json({
      user: user.toJSON(),
      redirectTo: sanitizeRedirectPath(req.body?.redirectTo),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Phase 1 & 2: Dual rate-limiting, account lockout, constant-time password check, generic errors.
 */
authRouter.post(
  "/login",
  loginIpLimiter,
  loginAccountLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid email or password" });
        return;
      }

      const { email, password } = parsed.data;
      const user = await UserModel.findOne({ email }).select(
        "+passwordHash +failedLoginAttempts +lockUntil +tokenVersion"
      );

      const now = new Date();
      const isLocked = Boolean(user?.lockUntil && user.lockUntil.getTime() > now.getTime());

      // Always execute bcrypt comparison to prevent timing-based user enumeration.
      const passwordMatches = await verifyPasswordConstantTime(
        password,
        isLocked ? null : user?.passwordHash
      );

      if (!user || isLocked || !passwordMatches) {
        if (user && !isLocked) {
          const nextAttempts = (user.failedLoginAttempts || 0) + 1;
          const update: Record<string, unknown> = { failedLoginAttempts: nextAttempts };
          if (nextAttempts >= MAX_FAILED_LOGIN_ATTEMPTS) {
            update.lockUntil = new Date(now.getTime() + ACCOUNT_LOCK_DURATION_MS);
          }
          await UserModel.updateOne({ _id: user._id }, { $set: update });
        }
        // Generic error hides whether email exists or account is locked (anti-enumeration).
        res.status(401).json({ error: "Invalid email or password" });
        return;
      }

      if (user.failedLoginAttempts > 0 || user.lockUntil) {
        await UserModel.updateOne(
          { _id: user._id },
          { $set: { failedLoginAttempts: 0, lockUntil: null } }
        );
      }

      const { refreshTokenTtlMs } = getAuthConfig();
      const rawRefreshToken = generateOpaqueToken(32);
      const familyId = generateOpaqueToken(16);

      await SessionModel.create({
        userId: user._id,
        tokenHash: hashOpaqueToken(rawRefreshToken),
        familyId,
        userAgent: (req.get("user-agent") || "unknown").slice(0, 256),
        ip: getClientIp(req),
        expiresAt: new Date(now.getTime() + refreshTokenTtlMs),
      });

      const accessToken = signAccessToken(String(user._id), user.tokenVersion);
      setAuthCookies(res, accessToken, rawRefreshToken);
      issueCsrfCookie(res);

      res.json({
        user: user.toJSON(),
        redirectTo: sanitizeRedirectPath(req.body?.redirectTo),
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/auth/refresh
 * Phase 3: Atomic refresh token rotation with reuse detection & race-condition protection.
 */
authRouter.post("/refresh", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!rawRefresh || typeof rawRefresh !== "string") {
      clearAuthCookies(res);
      res.status(401).json({ error: "Session expired" });
      return;
    }

    const tokenHash = hashOpaqueToken(rawRefresh);
    const existing = await SessionModel.findOne({ tokenHash });
    if (!existing) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Session expired" });
      return;
    }

    const now = new Date();

    // WARNING: Reuse detection. If an already-revoked refresh token is presented,
    // either the token was stolen and replayed or a race occurred. Revoke the entire family.
    if (existing.revokedAt !== null) {
      await SessionModel.updateMany(
        { familyId: existing.familyId, revokedAt: null },
        { $set: { revokedAt: now } }
      );
      clearAuthCookies(res);
      res.status(401).json({ error: "Session invalidated for security" });
      return;
    }

    if (existing.expiresAt.getTime() <= now.getTime()) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Session expired" });
      return;
    }

    const nextRawRefresh = generateOpaqueToken(32);
    const nextHash = hashOpaqueToken(nextRawRefresh);

    // Atomic conditional update prevents concurrent refresh race conditions from minting two tokens.
    const rotated = await SessionModel.findOneAndUpdate(
      { _id: existing._id, revokedAt: null, expiresAt: { $gt: now } },
      { $set: { revokedAt: now, replacedByHash: nextHash } },
      { returnDocument: "after" }
    );

    if (!rotated) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Session expired" });
      return;
    }

    const user = await UserModel.findById(existing.userId).select("tokenVersion");
    if (!user) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Session expired" });
      return;
    }

    const { refreshTokenTtlMs } = getAuthConfig();
    await SessionModel.create({
      userId: user._id,
      tokenHash: nextHash,
      familyId: existing.familyId,
      userAgent: (req.get("user-agent") || "unknown").slice(0, 256),
      ip: getClientIp(req),
      expiresAt: new Date(now.getTime() + refreshTokenTtlMs),
    });

    const accessToken = signAccessToken(String(user._id), user.tokenVersion);
    setAuthCookies(res, accessToken, nextRawRefresh);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout
 * Phase 3: Server-side session invalidation for the current device.
 */
authRouter.post("/logout", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    if (typeof rawRefresh === "string" && rawRefresh.length > 0) {
      await SessionModel.updateOne(
        { tokenHash: hashOpaqueToken(rawRefresh), revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
    clearAuthCookies(res);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout-all
 * Phase 3: Revokes all refresh sessions and bumps tokenVersion to invalidate all access JWTs.
 */
authRouter.post(
  "/logout-all",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as AuthenticatedRequest).userId;
      await Promise.all([
        SessionModel.updateMany(
          { userId, revokedAt: null },
          { $set: { revokedAt: new Date() } }
        ),
        UserModel.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } }),
      ]);
      clearAuthCookies(res);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/auth/me
 * Returns the authenticated user's sanitized profile.
 */
authRouter.get("/me", requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).userId;
    const user = await UserModel.findById(userId);
    if (!user) {
      clearAuthCookies(res);
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    res.json({ user: user.toJSON() });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/forgot-password
 * Phase 3: Issues a one-time expiring CSPRNG reset token without leaking account existence.
 */
authRouter.post(
  "/forgot-password",
  forgotIpLimiter,
  forgotAccountLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = forgotPasswordSchema.safeParse(req.body);
      // Always respond with 200 generic message so attackers cannot probe registered emails.
      const genericMsg =
        "If an account exists for that email, a password reset link has been sent.";

      if (!parsed.success) {
        res.status(200).json({ message: genericMsg });
        return;
      }

      const user = await UserModel.findOne({ email: parsed.data.email }).select("_id email");
      if (user) {
        const now = new Date();
        // Invalidate any prior unused reset tokens for this user.
        await PasswordResetTokenModel.updateMany(
          { userId: user._id, usedAt: null },
          { $set: { usedAt: now } }
        );

        const rawToken = generateOpaqueToken(32);
        await PasswordResetTokenModel.create({
          userId: user._id,
          tokenHash: hashOpaqueToken(rawToken),
          expiresAt: new Date(now.getTime() + RESET_TOKEN_TTL_MS),
        });

        const { clientUrl } = getAuthConfig();
        const resetUrl = `${clientUrl.replace(/\/$/, "")}/#/reset-password?token=${rawToken}`;
        await sendPasswordResetEmail(user.email, resetUrl);
      }

      res.status(200).json({ message: genericMsg });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/auth/reset-password
 * Phase 3: Atomically consumes one-time reset token, updates password, and revokes all sessions.
 */
authRouter.post(
  "/reset-password",
  forgotIpLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = resetPasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || "Invalid reset request",
        });
        return;
      }

      const { token, password } = parsed.data;
      const now = new Date();
      const tokenHash = hashOpaqueToken(token);

      // Atomic findOneAndUpdate prevents token reuse under concurrent requests.
      const consumedToken = await PasswordResetTokenModel.findOneAndUpdate(
        { tokenHash, usedAt: null, expiresAt: { $gt: now } },
        { $set: { usedAt: now } },
        { returnDocument: "after" }
      );

      if (!consumedToken) {
        res.status(400).json({ error: "Invalid or expired password reset token" });
        return;
      }

      const passwordHash = await hashPassword(password);
      await Promise.all([
        UserModel.updateOne(
          { _id: consumedToken.userId },
          {
            $set: {
              passwordHash,
              passwordChangedAt: now,
              failedLoginAttempts: 0,
              lockUntil: null,
            },
            $inc: { tokenVersion: 1 },
          }
        ),
        SessionModel.updateMany(
          { userId: consumedToken.userId, revokedAt: null },
          { $set: { revokedAt: now } }
        ),
      ]);

      clearAuthCookies(res);
      res.json({ ok: true, message: "Password updated. Please log in with your new password." });
    } catch (err) {
      next(err);
    }
  }
);
