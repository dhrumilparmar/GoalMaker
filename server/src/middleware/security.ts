import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { RateLimitModel } from "../models/RateLimit.js";
import { getAuthConfig } from "../config/auth.js";
import { CSRF_COOKIE_NAME, generateOpaqueToken } from "../services/tokenService.js";

export interface RateLimitOptions {
  prefix: string;
  windowMs: number;
  maxAttempts: number;
  keyExtractor: (req: Request) => string | null;
}

/**
 * MongoDB-backed atomic rate limiter.
 *
 * Prevents brute-force and credential stuffing attacks across restarts without requiring Redis.
 * Combines IP-based and account-identifier-based keys to resist IP rotation bypasses.
 */
export function createMongoRateLimiter(options: RateLimitOptions) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawKey = options.keyExtractor(req);
      if (!rawKey) {
        next();
        return;
      }

      const now = new Date();
      const windowBucket = Math.floor(now.getTime() / options.windowMs);
      const resetAt = new Date((windowBucket + 1) * options.windowMs);
      const key = `${options.prefix}:${windowBucket}:${rawKey}`;

      // Atomic increment avoids read-then-write race conditions under concurrent attack traffic.
      const record = await RateLimitModel.findOneAndUpdate(
        { key },
        {
          $inc: { count: 1 },
          $setOnInsert: { resetAt },
        },
        { upsert: true, returnDocument: "after" }
      );

      if (record.count > options.maxAttempts) {
        const retryAfterSec = Math.max(1, Math.ceil((resetAt.getTime() - now.getTime()) / 1000));
        res.setHeader("Retry-After", String(retryAfterSec));
        res.status(429).json({
          error: "Too many requests. Please wait a few minutes and try again.",
        });
        return;
      }

      next();
    } catch (err) {
      // Fail closed on rate-limiter storage errors? Log and pass to error handler so
      // attackers cannot bypass rate limits by inducing DB errors.
      next(err);
    }
  };
}

export function getClientIp(req: Request): string {
  // Rely on Express's req.ip (configure `app.set("trust proxy", 1)` behind reverse proxies).
  return (req.ip || req.socket.remoteAddress || "unknown").slice(0, 64);
}

/**
 * Issues a 256-bit CSPRNG CSRF token in a non-HttpOnly SameSite=Lax cookie.
 * Same-origin JavaScript reads it and echoes it in the `X-CSRF-Token` header;
 * cross-origin attackers cannot read cookies due to the browser Same-Origin Policy.
 */
export function issueCsrfCookie(res: Response): string {
  const { isProduction, cookieDomain } = getAuthConfig();
  const token = generateOpaqueToken(32);
  res.cookie(CSRF_COOKIE_NAME, token, {
    httpOnly: false,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  });
  return token;
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Double-submit CSRF protection using constant-time comparison.
 *
 * WARNING: Never use `===` to compare security tokens; timing differences leak prefix bytes.
 */
export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get("x-csrf-token");

  if (
    typeof cookieToken !== "string" ||
    typeof headerToken !== "string" ||
    cookieToken.length < 32 ||
    cookieToken.length !== headerToken.length
  ) {
    res.status(403).json({ error: "Invalid or missing CSRF token" });
    return;
  }

  const a = Buffer.from(cookieToken, "utf8");
  const b = Buffer.from(headerToken, "utf8");
  if (!crypto.timingSafeEqual(a, b)) {
    res.status(403).json({ error: "Invalid or missing CSRF token" });
    return;
  }

  next();
}

/**
 * Validates post-auth redirect paths to prevent Open Redirect phishing attacks.
 * Only relative in-app paths starting with a single `/` are permitted.
 */
export function sanitizeRedirectPath(raw: unknown, fallback = "/goals"): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}
