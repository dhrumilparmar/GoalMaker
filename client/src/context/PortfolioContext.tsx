import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Goal, PortfolioExport, Ticket } from "../../../shared/types";
import { api } from "../api/client";
import { useAuth } from "./AuthContext";
import { notify } from "../utils/notify";

interface PortfolioContextValue {
  goals: Goal[];
  loading: boolean;
  error: string | null;
  theme: "dark" | "light";
  toggleTheme: () => void;
  refreshGoals: () => Promise<void>;
  createGoal: (payload: Partial<Goal> & { title: string; prefix: string }) => Promise<Goal>;
  updateGoal: (goalId: string, patch: Partial<Goal>) => Promise<Goal>;
  deleteGoal: (goalId: string) => Promise<void>;
  createTicket: (
    goalId: string,
    payload: Partial<Ticket> & { title: string; phase: string }
  ) => Promise<Ticket>;
  updateTicket: (goalId: string, ticketId: string, patch: Partial<Ticket>) => Promise<void>;
  deleteTicket: (goalId: string, ticketId: string) => Promise<void>;
  importPortfolio: (data: PortfolioExport) => Promise<void>;
  resetPortfolio: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);
const THEME_KEY = "smarter_command_center_theme_v1";

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authLoading } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      notify.info(`Switched to ${next} mode`);
      return next;
    });
  }, []);

  const refreshGoals = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getGoals();
      setGoals(data.goals);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load goals";
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setGoals([]);
      setLoading(false);
      setError(null);
      return;
    }
    void refreshGoals();
  }, [user, authLoading, refreshGoals]);

  const createGoal = useCallback(
    async (payload: Partial<Goal> & { title: string; prefix: string }) => {
      const created = await api.createGoal(payload);
      setGoals((prev) => [...prev, created]);
      notify.success(`Created goal "${created.title}"`);
      return created;
    },
    []
  );

  const updateGoal = useCallback(async (goalId: string, patch: Partial<Goal>) => {
    const updated = await api.updateGoal(goalId, patch);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? updated : g)));
    return updated;
  }, []);

  const deleteGoal = useCallback(async (goalId: string) => {
    await api.deleteGoal(goalId);
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    notify.success("Goal deleted");
  }, []);

  const createTicket = useCallback(
    async (goalId: string, payload: Partial<Ticket> & { title: string; phase: string }) => {
      const { ticket, goal } = await api.createTicket(goalId, payload);
      setGoals((prev) => prev.map((g) => (g.id === goalId ? goal : g)));
      notify.success(`Created ${ticket.id}`);
      return ticket;
    },
    []
  );

  const updateTicket = useCallback(
    async (goalId: string, ticketId: string, patch: Partial<Ticket>) => {
      const { goal } = await api.updateTicket(goalId, ticketId, patch);
      setGoals((prev) => prev.map((g) => (g.id === goalId ? goal : g)));
    },
    []
  );

  const deleteTicket = useCallback(async (goalId: string, ticketId: string) => {
    const { goal } = await api.deleteTicket(goalId, ticketId);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? goal : g)));
    notify.success(`Deleted ${ticketId}`);
  }, []);

  const importPortfolio = useCallback(async (data: PortfolioExport) => {
    const res = await api.importPortfolio(data);
    setGoals(res.goals);
    notify.success(`Imported ${res.goals.length} goal(s)`);
  }, []);

  const resetPortfolio = useCallback(async () => {
    const res = await api.resetPortfolio();
    setGoals(res.goals);
    notify.success("Portfolio reset to defaults");
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        goals,
        loading,
        error,
        theme,
        toggleTheme,
        refreshGoals,
        createGoal,
        updateGoal,
        deleteGoal,
        createTicket,
        updateTicket,
        deleteTicket,
        importPortfolio,
        resetPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error("usePortfolio must be used inside PortfolioProvider");
  return ctx;
}
