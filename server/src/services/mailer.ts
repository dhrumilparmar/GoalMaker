import nodemailer from "nodemailer";
import { getAuthConfig } from "../config/auth.js";

/**
 * Mailer service for transactional security emails (password reset).
 *
 * WARNING: Never log raw reset tokens in production logs.
 * In development (when SMTP_HOST is unset), logs the reset URL to stdout for local testing.
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  resetUrl: string
): Promise<void> {
  const { isProduction } = getAuthConfig();
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM || "GoalMaker Security <no-reply@goalmaker.local>";

  if (!host) {
    if (isProduction) {
      throw new Error("SMTP_HOST must be configured in production to send password reset emails.");
    }
    console.info(`[DEV-MAILER] Password reset link for ${toEmail}: ${resetUrl}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(user && pass ? { auth: { user, pass } } : {}),
  });

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: "Reset your GoalMaker password",
    text: [
      "You requested a password reset for your GoalMaker account.",
      "",
      `Reset your password using this one-time link (valid for 15 minutes):`,
      resetUrl,
      "",
      "If you did not request this, you can safely ignore this email.",
    ].join("\n"),
    html: [
      "<p>You requested a password reset for your GoalMaker account.</p>",
      `<p><a href="${resetUrl}">Reset your password</a> (one-time link, valid for 15 minutes).</p>`,
      "<p>If you did not request this, you can safely ignore this email.</p>",
    ].join("\n"),
  });
}
