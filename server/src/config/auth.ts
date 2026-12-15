import crypto from "node:crypto";

/**
 * Auth & Security Configuration
 *
 * WARNING: Never hardcode cryptographic secrets in source code.
 * In production, missing or weak secrets cause an immediate startup failure
 * rather than falling back to predictable defaults (prevents JWT forgery).
 */
export interface AuthConfig {
  accessTokenSecret: string;
  refreshTokenPepper: string;
  accessTokenTtlSeconds: number;
  refreshTokenTtlMs: number;
  bcryptRounds: number;
  maxPasswordBytes: number;
  isProduction: boolean;
  clientUrl: string;
  cookieDomain?: string;
}

let cachedDevAccessSecret: string | null = null;
let cachedDevRefreshPepper: string | null = null;

function requireSecret(envName: string, devFallback: () => string, isProduction: boolean): string {
  const value = process.env[envName]?.trim();
  if (value && value.length >= 32 && !value.startsWith("replace-with-")) {
    return value;
  }
  if (isProduction) {
    // WARNING: Fail closed in production so attackers cannot forge JWTs using a known default secret.
    throw new Error(
      `FATAL: ${envName} must be set to a cryptographically random string (>= 32 chars) in production.`
    );
  }
  if (process.env.NODE_ENV !== "test") {
    console.warn(
      `[auth-config] ${envName} is not set or is a placeholder. Using ephemeral random secret for ${process.env.NODE_ENV || "development"} only.`
    );
  }
  return devFallback();
}

export function getAuthConfig(): AuthConfig {
  const isProduction = process.env.NODE_ENV === "production";

  const accessTokenSecret = requireSecret(
    "ACCESS_TOKEN_SECRET",
    () => {
      if (!cachedDevAccessSecret) {
        cachedDevAccessSecret = crypto.randomBytes(64).toString("hex");
      }
      return cachedDevAccessSecret;
    },
    isProduction
  );

  const refreshTokenPepper = requireSecret(
    "REFRESH_TOKEN_PEPPER",
    () => {
      if (!cachedDevRefreshPepper) {
        cachedDevRefreshPepper = crypto.randomBytes(64).toString("hex");
      }
      return cachedDevRefreshPepper;
    },
    isProduction
  );

  return {
    accessTokenSecret,
    refreshTokenPepper,
    // Short-lived access token (15 minutes) limits the blast radius if an access JWT is leaked.
    accessTokenTtlSeconds: 15 * 60,
    // Refresh token persists for 7 days, rotated on every use with reuse detection.
    refreshTokenTtlMs: 7 * 24 * 60 * 60 * 1000,
    // 12 rounds balances ~250ms per hash against brute-force resistance on modern CPUs.
    bcryptRounds: 12,
    // WARNING: bcrypt silently truncates passwords beyond 72 bytes; we reject >72 bytes explicitly.
    maxPasswordBytes: 72,
    isProduction,
    clientUrl: process.env.CLIENT_URL || process.env.CORS_ORIGIN || "http://localhost:5173",
    cookieDomain: process.env.COOKIE_DOMAIN || undefined,
  };
}
