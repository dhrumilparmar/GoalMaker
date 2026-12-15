import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { PortfolioExport } from "../../../shared/types.js";
import { GoalModel } from "../models/Goal.js";
import { UserModel } from "../models/User.js";
import { hashPassword } from "../services/tokenService.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rawSeed = readFileSync(join(__dirname, "defaultPortfolio.json"), "utf8");
export const DEFAULT_PORTFOLIO: PortfolioExport = JSON.parse(rawSeed);

/**
 * Seeds the admin account from environment variables (ADMIN_EMAIL, ADMIN_USERNAME, ADMIN_PASSWORD)
 * and attaches the default Cloud AI Engineer goal to the admin account if it has no goals yet.
 *
 * WARNING: Never hardcode default admin passwords in source code. If env vars are unset,
 * seeding is skipped safely.
 */
export async function seedIfEmpty(): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminUsername = process.env.ADMIN_USERNAME?.trim() || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[seed] ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin account seeding."
      );
    }
    return false;
  }

  if (Buffer.byteLength(adminPassword, "utf8") > 72) {
    throw new Error("ADMIN_PASSWORD must not exceed 72 UTF-8 bytes.");
  }

  let admin = await UserModel.findOne({ email: adminEmail });
  if (!admin) {
    const passwordHash = await hashPassword(adminPassword);
    admin = await UserModel.create({
      username: adminUsername,
      email: adminEmail,
      role: "admin",
      passwordHash,
    });
    console.log(`[seed] Created admin account (${adminEmail}).`);
  }

  const adminGoalCount = await GoalModel.countDocuments({ userId: admin._id });
  if (adminGoalCount === 0 && DEFAULT_PORTFOLIO.goals.length > 0) {
    const docs = DEFAULT_PORTFOLIO.goals.map((g) => ({
      ...g,
      userId: admin._id,
    }));
    await GoalModel.insertMany(docs);
    console.log(
      `[seed] Seeded ${docs.length} goal(s) for admin (${adminEmail}).`
    );
    return true;
  }

  return false;
}
