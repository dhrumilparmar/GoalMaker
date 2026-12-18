import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  evaluatePassword,
  isPasswordStrong,
  validateEmail,
  validateUsername,
} from "../utils/passwordValidation";
import { notify } from "../utils/notify";
import "../styles/auth.css";

export const SignupPage: React.FC = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const checks = evaluatePassword(password);
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const usernameErr = username.length > 0 ? validateUsername(username) : null;
  const emailErr = email.length > 0 ? validateEmail(email) : null;

  const canSubmit =
    !submitting &&
    validateUsername(username) === null &&
    validateEmail(email) === null &&
    isPasswordStrong(password) &&
    password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const uErr = validateUsername(username);
    if (uErr) {
      setError(uErr);
      notify.warning(uErr);
      return;
    }
    const eErr = validateEmail(email);
    if (eErr) {
      setError(eErr);
      notify.warning(eErr);
      return;
    }
    if (!isPasswordStrong(password)) {
      const msg = "Please satisfy all password requirements before continuing.";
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
      await signup({
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirmPassword,
      });
      navigate("/goals", { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Signup failed";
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
          <span className="auth-badge">GoalMaker Security</span>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">
            Sign up to manage your SMARTER goals securely.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="signup-username">Username</label>
            <input
              id="signup-username"
              className="auth-input"
              type="text"
              autoComplete="username"
              placeholder="e.g. alex_dev"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            {usernameErr && <span className="auth-field-error">{usernameErr}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="signup-email">Email (Gmail or any valid email)</label>
            <input
              id="signup-email"
              className="auth-input"
              type="email"
              autoComplete="email"
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {emailErr && <span className="auth-field-error">{emailErr}</span>}
          </div>

          <div className="auth-field">
            <label htmlFor="signup-password">Password</label>
            <div className="auth-input-wrap">
              <input
                id="signup-password"
                className="auth-input auth-input-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-toggle-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <ul className="auth-checklist" aria-label="Password requirements">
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
            <label htmlFor="signup-confirm-password">Confirm Password</label>
            <div className="auth-input-wrap">
              <input
                id="signup-confirm-password"
                className="auth-input auth-input-password"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-toggle-btn"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
            {confirmPassword.length > 0 && (
              <span className={passwordsMatch ? "auth-field-ok" : "auth-field-error"}>
                {passwordsMatch ? "✓ Passwords match" : "Passwords do not match"}
              </span>
            )}
          </div>

          <button type="submit" className="auth-submit" disabled={!canSubmit}>
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="auth-footer">
          <span>Already have an account?</span>
          <Link className="auth-link" to="/login">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
};
