import React from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PortfolioProvider, usePortfolio } from "./context/PortfolioContext";
import { PortfolioView } from "./pages/PortfolioView";
import { TrackerView } from "./pages/TrackerView";
import { SignupPage } from "./pages/SignupPage";
import { LoginPage } from "./pages/LoginPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";

const ToastBanner: React.FC = () => {
  const { toast } = usePortfolio();
  return (
    <div id="toast-banner" className={`toast ${toast ? "show" : ""}`}>
      <span style={{ color: "#34d399" }}>●</span>
      <span id="toast-text">{toast}</span>
    </div>
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, authLoading } = useAuth();
  if (authLoading) {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: "center" }}>
          Verifying session...
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const PublicOnlyRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  return user ? <Navigate to="/goals" replace /> : children;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <PortfolioProvider>
        <HashRouter>
          <Routes>
            <Route
              path="/signup"
              element={
                <PublicOnlyRoute>
                  <SignupPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/goals"
              element={
                <ProtectedRoute>
                  <PortfolioView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tracker/:goalId"
              element={
                <ProtectedRoute>
                  <TrackerView />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </HashRouter>
        <ToastBanner />
      </PortfolioProvider>
    </AuthProvider>
  );
};

export default App;
