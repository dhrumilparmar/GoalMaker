import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface SessionDocument extends Document {
  userId: Types.ObjectId;
  tokenHash: string;
  familyId: string;
  userAgent: string;
  ip: string;
  revokedAt: Date | null;
  replacedByHash: string | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<SessionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
      // WARNING: Store only the HMAC-SHA256 hash of the refresh token so a database read leak
      // cannot be used to hijack active sessions.
    },
    familyId: {
      type: String,
      required: true,
      index: true,
      // Groups rotated refresh tokens into a single login lineage to detect token theft/reuse.
    },
    userAgent: {
      type: String,
      default: "unknown",
      maxlength: 256,
    },
    ip: {
      type: String,
      default: "unknown",
      maxlength: 64,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    replacedByHash: {
      type: String,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// MongoDB TTL index automatically purges expired sessions without cron jobs or manual sweeps.
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SessionModel = mongoose.model<SessionDocument>("Session", SessionSchema);
