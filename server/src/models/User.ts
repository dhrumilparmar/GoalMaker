import mongoose, { Schema, type Document } from "mongoose";

export interface UserDocument extends Document {
  username: string;
  email: string;
  role: "user" | "admin";
  passwordHash: string;
  tokenVersion: number;
  failedLoginAttempts: number;
  lockUntil: Date | null;
  passwordChangedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<UserDocument>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 32,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true, // Prevents duplicate accounts via case variations (e.g., User@gmail.com vs user@gmail.com)
      trim: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    passwordHash: {
      type: String,
      required: true,
      // WARNING: Never return passwordHash by default in queries to prevent accidental credential leaks.
      select: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      // Incremented on password reset or "logout all devices" to immediately invalidate issued access JWTs.
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        delete ret.failedLoginAttempts;
        delete ret.lockUntil;
        delete ret.tokenVersion;
        return ret;
      },
    },
  }
);

export const UserModel = mongoose.model<UserDocument>("User", UserSchema);
