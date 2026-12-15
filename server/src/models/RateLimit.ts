import mongoose, { Schema, type Document } from "mongoose";

export interface RateLimitDocument extends Document {
  key: string;
  count: number;
  resetAt: Date;
}

const RateLimitSchema = new Schema<RateLimitDocument>({
  key: {
    type: String,
    required: true,
    unique: true,
    index: true,
    // Keyed by e.g. "ip:1.2.3.4:login" or "user:email@example.com:login"
  },
  count: {
    type: Number,
    required: true,
    default: 0,
  },
  resetAt: {
    type: Date,
    required: true,
  },
});

// Automatically purge expired rate-limit windows via MongoDB TTL.
RateLimitSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitModel = mongoose.model<RateLimitDocument>("RateLimit", RateLimitSchema);
