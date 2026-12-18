import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { evaluatePassword, isPasswordStrong } from "../utils/passwordValidation";
import { notify } from "../utils/notify";
import "../styles/auth.css";

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const checks = evaluatePassword(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!token) {
      const msg = "Missing password reset token. Please request a new reset link.";
      setError(msg);
      notify.warning(msg);
      return;
    }
    if (!isPasswordStrong(password)) {
      const msg = "Please satisfy all password requirements.";
      setError(msg);
      notify.warning(msg);
      return;
    }
    if (password !== confirmPassword) {
      const msg = "Password and confirm password do not match.";
      setError(msg);
      notify.warning(msg);
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.resetPassword({ token, password, confirmPassword });
      setMessage(res.message);
      notify.success(res.message || "Password reset successfully.");
      setTimeout(() => navigate("/login", { replace: true }), 1400);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Reset failed";
      setError(msg);
      notify.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-badge">Account Recovery</span>
          <h1 className="auth-title">Choose a new password</h1>
          <p className="auth-subtitle">
            All existing sessions will be signed out after your password is updated.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-alert-error" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="auth-alert-success" role="status">
              {message}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="reset-password">New Password</label>
            <input
              id="reset-password"
              className="auth-input"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <ul className="auth-checklist">
              <li className={checks.minLength ? "auth-check-ok" : "auth-check-missing"}>
                {checks.minLength ? "✓" : "•"} 10+ characters
              </li>
              <li className={checks.maxBytes ? "auth-check-ok" : "auth-check-missing"}>
                {checks.maxBytes ? "✓" : "•"} Max 72 bytes
              </li>
              <li className={checks.uppercase ? "auth-check-ok" : "auth-check-missing"}>
                {checks.uppercase ? "✓" : "•"} Uppercase (A-Z)
              </li>
              <li className={checks.lowercase ? "auth-check-ok" : "auth-check-missing"}>
                {checks.lowercase ? "✓" : "•"} Lowercase (a-z)
              </li>
              <li className={checks.digit ? "auth-check-ok" : "auth-check-missing"}>
                {checks.digit ? "✓" : "•"} Number (0-9)
              </li>
              <li className={checks.special ? "auth-check-ok" : "auth-check-missing"}>
                {checks.special ? "✓" : "•"} Special (!@#$...)
              </li>
            </ul>
          </div>

          <div className="auth-field">
            <label htmlFor="reset-confirm-password">Confirm New Password</label>
            <input
              id="reset-confirm-password"
              className="auth-input"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {confirmPassword.length > 0 && (
              <span className={passwordsMatch ? "auth-field-ok" : "auth-field-error"}>
                {passwordsMatch ? "✓ Passwords match" : "Passwords do not match"}
              </span>
            )}
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>

        <div className="auth-footer">
          <Link className="auth-link" to="/login">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};
