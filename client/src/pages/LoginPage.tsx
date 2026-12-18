import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateEmail } from "../utils/passwordValidation";
import { notify } from "../utils/notify";
import "../styles/auth.css";

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const eErr = validateEmail(email);
    if (eErr) {
      setError(eErr);
      notify.warning(eErr);
      return;
    }
    if (!password) {
      const msg = "Password is required.";
      setError(msg);
      notify.warning(msg);
      return;
    }

    try {
      setSubmitting(true);
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
      navigate("/goals", { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Invalid email or password";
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
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Log in with your email and password.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="login-email">Email (Gmail or any valid email)</label>
            <input
              id="login-email"
              className="auth-input"
              type="email"
              autoComplete="email"
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-input-wrap">
              <input
                id="login-password"
                className="auth-input auth-input-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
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
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Log In"}
          </button>
        </form>

        <div className="auth-footer">
          <Link className="auth-link" to="/forgot-password">
            Forgot password?
          </Link>
          <Link className="auth-link" to="/signup">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};
