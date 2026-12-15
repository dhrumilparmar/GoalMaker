import "dotenv/config";
import { connectDB } from "../config/db.js";
import { GoalModel } from "../models/Goal.js";
import { UserModel } from "../models/User.js";
import { SessionModel } from "../models/Session.js";
import { RateLimitModel } from "../models/RateLimit.js";
import { PasswordResetTokenModel } from "../models/PasswordResetToken.js";
import { seedIfEmpty } from "./defaultPortfolio.js";
import mongoose from "mongoose";

async function flushAndSeed() {
  const uri = process.env.MONGODB_URI || "";
  if (!uri) {
    throw new Error("MONGODB_URI must be set in server/.env");
  }

  await connectDB(uri);

  await Promise.all([
    GoalModel.deleteMany({}),
    UserModel.deleteMany({}),
    SessionModel.deleteMany({}),
    RateLimitModel.deleteMany({}),
    PasswordResetTokenModel.deleteMany({}),
  ]);
  console.log("[flush] Cleared goals, users, sessions, rateLimits, and resetTokens.");

  // Ensure compound { userId, id } index is synced and legacy single-field id index is dropped if present.
  try {
    await GoalModel.collection.dropIndex("id_1");
    console.log("[flush] Dropped legacy single-field id_1 index on goals.");
  } catch {
    // Index did not exist; safe to ignore.
  }
  await GoalModel.syncIndexes();

  await seedIfEmpty();
  await mongoose.disconnect();
  console.log("[flush] Done.");
}

flushAndSeed().catch((err) => {
  console.error("[flush] Failed:", err);
  process.exit(1);
});
