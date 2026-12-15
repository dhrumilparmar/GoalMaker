import type { Request, Response, NextFunction } from "express";
import { UserModel } from "../models/User.js";
import { ACCESS_COOKIE_NAME, verifyAccessToken } from "../services/tokenService.js";

export interface AuthenticatedRequest extends Request {
  userId: string;
}

/**
 * Verifies the HttpOnly access JWT and cross-checks tokenVersion against MongoDB.
 *
 * Why check tokenVersion in DB?
 * Pure stateless JWTs cannot be revoked before expiry. Checking `tv` against UserModel
 * ensures "Logout all devices" and password resets take effect immediately.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[ACCESS_COOKIE_NAME];
    if (!token || typeof token !== "string") {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const user = await UserModel.findById(payload.sub).select("tokenVersion");
    if (!user || user.tokenVersion !== payload.tv) {
      res.status(401).json({ error: "Session expired or revoked" });
      return;
    }

    (req as AuthenticatedRequest).userId = String(user._id);
    next();
  } catch (err) {
    next(err);
  }
}
