import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, type AuthUser } from "../api/client";
import { notify } from "../utils/notify";

interface AuthContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  signup: (payload: {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  login: (payload: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      setAuthLoading(true);
      await api.ensureCsrf();
      const data = await api.me();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signup = useCallback(
    async (payload: {
      username: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) => {
      const data = await api.signup(payload);
      setUser(data.user);
      notify.success(`Welcome, ${data.user.username}! Account created.`);
    },
    []
  );

  const login = useCallback(async (payload: { email: string; password: string }) => {
    const data = await api.login(payload);
    setUser(data.user);
    notify.success(`Welcome back, ${data.user.username}!`);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
      notify.info("Signed out");
    } catch (err) {
      notify.fromError(err, "Sign out request failed");
    } finally {
      setUser(null);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await api.logoutAll();
      notify.info("Signed out from all devices");
    } catch (err) {
      notify.fromError(err, "Sign out request failed");
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, authLoading, signup, login, logout, logoutAll, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
