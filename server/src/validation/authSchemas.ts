import { z } from "zod";

/**
 * Server-side input validation schemas using Zod.
 *
 * WARNING: Client-side validation is strictly for UX and can be trivially bypassed
 * with curl/Postman. Every auth endpoint must validate and sanitize inputs here.
 */

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters")
  .max(32, "Username must be at most 32 characters")
  .regex(/^[a-zA-Z0-9_-]+$/, "Username may only contain letters, numbers, underscores, and hyphens");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(5, "Email is required")
  .max(254, "Email must be at most 254 characters")
  .email("Please enter a valid email address");

const passwordPolicySchema = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
    // Prevents bcrypt's silent 72-byte truncation vulnerability where passwords
    // differing only after byte 72 hash identically.
    message: "Password must not exceed 72 bytes",
  })
  .refine((val) => /[a-z]/.test(val), {
    message: "Password must include at least one lowercase letter",
  })
  .refine((val) => /[A-Z]/.test(val), {
    message: "Password must include at least one uppercase letter",
  })
  .refine((val) => /\d/.test(val), {
    message: "Password must include at least one number",
  })
  .refine((val) => /[^a-zA-Z0-9]/.test(val), {
    message: "Password must include at least one special character",
  });

export const signupSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Password is required")
    .refine((val) => Buffer.byteLength(val, "utf8") <= 72, {
      message: "Invalid credentials",
    }),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{64}$/, "Invalid or expired reset token"),
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
