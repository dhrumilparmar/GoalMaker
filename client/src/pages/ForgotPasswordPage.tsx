import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { validateEmail } from "../utils/passwordValidation";
import { notify } from "../utils/notify";
import "../styles/auth.css";

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const eErr = validateEmail(email);
    if (eErr) {
      setError(eErr);
      notify.warning(eErr);
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.forgotPassword(email.trim().toLowerCase());
      setMessage(res.message);
      notify.success(res.message);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to process request";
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
          <h1 className="auth-title">Reset your password</h1>
          <p className="auth-subtitle">
            Enter your account email and we will send a one-time reset link.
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
            <label htmlFor="forgot-email">Email</label>
            <input
              id="forgot-email"
              className="auth-input"
              type="email"
              autoComplete="email"
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <div className="auth-footer">
          <Link className="auth-link" to="/login">
            Back to login
          </Link>
          <Link className="auth-link" to="/signup">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};
