import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Response } from "express";
import { getAuthConfig } from "../config/auth.js";

export interface AccessTokenPayload {
  sub: string;
  tv: number;
  type: "access";
}

export const ACCESS_COOKIE_NAME = "gm_access";
export const REFRESH_COOKIE_NAME = "gm_refresh";
export const CSRF_COOKIE_NAME = "gm_csrf";

// Pre-computed dummy bcrypt hash (12 rounds) used when a login email does not exist,
// so response timing matches a real bcrypt comparison (prevents user enumeration via timing side-channel).
const DUMMY_BCRYPT_HASH = "$2a$12$C6UzMDM.H6dfI/f/IKcEeO9M4cN4Z0z8J3e1mO6yP5e7x8v4qW6mO";

export async function hashPassword(plain: string): Promise<string> {
  const { bcryptRounds } = getAuthConfig();
  return bcrypt.hash(plain, bcryptRounds);
}

export async function verifyPasswordConstantTime(
  plain: string,
  storedHash: string | null | undefined
): Promise<boolean> {
  // Always run bcrypt.compare even if user does not exist to equalize CPU time (~250ms).
  const targetHash = storedHash || DUMMY_BCRYPT_HASH;
  const isMatch = await bcrypt.compare(plain, targetHash);
  return Boolean(storedHash) && isMatch;
}

export function generateOpaqueToken(bytes = 32): string {
  // Uses OS CSPRNG (crypto.randomBytes) for 256-bit entropy; immune to Math.random() prediction.
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashOpaqueToken(rawToken: string): string {
  const { refreshTokenPepper } = getAuthConfig();
  // Keyed HMAC-SHA256 prevents rainbow-table lookups if the database is leaked.
  return crypto.createHmac("sha256", refreshTokenPepper).update(rawToken).digest("hex");
}

export function signAccessToken(userId: string, tokenVersion: number): string {
  const { accessTokenSecret, accessTokenTtlSeconds } = getAuthConfig();
  const payload: AccessTokenPayload = {
    sub: userId,
    tv: tokenVersion,
    type: "access",
  };
  return jwt.sign(payload, accessTokenSecret, {
    algorithm: "HS256", // Pin algorithm to prevent alg=none or RS256/HS256 key-confusion attacks.
    expiresIn: accessTokenTtlSeconds,
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const { accessTokenSecret } = getAuthConfig();
  const decoded = jwt.verify(token, accessTokenSecret, {
    algorithms: ["HS256"], // Strictly reject any other JWT algorithm.
  });
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.sub !== "string" ||
    typeof decoded.tv !== "number" ||
    decoded.type !== "access"
  ) {
    throw new Error("Invalid access token claims");
  }
  return decoded as AccessTokenPayload;
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string
): void {
  const { isProduction, accessTokenTtlSeconds, refreshTokenTtlMs, cookieDomain } =
    getAuthConfig();

  // WARNING: HttpOnly prevents JavaScript (document.cookie) from reading tokens during an XSS attack.
  // SameSite=Lax blocks cross-site POST/PUT/DELETE cookie transmission (CSRF defense-in-depth).
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api",
    maxAge: accessTokenTtlSeconds * 1000,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    // Scope refresh cookie strictly to auth endpoints to minimize exposure surface.
    path: "/api/auth",
    maxAge: refreshTokenTtlMs,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  });
}

export function clearAuthCookies(res: Response): void {
  const { isProduction, cookieDomain } = getAuthConfig();
  const base = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  };
  res.clearCookie(ACCESS_COOKIE_NAME, { ...base, path: "/api" });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...base, path: "/api/auth" });
}
