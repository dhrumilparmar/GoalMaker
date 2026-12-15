import type { Goal, PortfolioExport, Ticket } from "../../../shared/types";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
}

const BASE = "/api";
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function getCookie(name: string): string | null {
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

async function ensureCsrfToken(): Promise<string> {
  const existing = getCookie("gm_csrf");
  if (existing) return existing;
  const res = await fetch(`${BASE}/auth/csrf`, { credentials: "include" });
  if (!res.ok) {
    throw new Error("Failed to initialize security token");
  }
  const data = (await res.json()) as { csrfToken: string };
  return data.csrfToken;
}

let refreshInFlight: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const csrf = await ensureCsrfToken();
        const res = await fetch(`${BASE}/auth/refresh`, {
          method: "POST",
          credentials: "include",
          headers: { "X-CSRF-Token": csrf },
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

async function request<T>(
  path: string,
  init?: RequestInit,
  allowRefresh = true
): Promise<T> {
  const method = (init?.method || "GET").toUpperCase();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((init?.headers as Record<string, string>) || {}),
  };

  if (!SAFE_METHODS.has(method)) {
    headers["X-CSRF-Token"] = await ensureCsrfToken();
  }

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    method,
    credentials: "include",
    headers,
  });

  if (
    res.status === 401 &&
    allowRefresh &&
    !path.startsWith("/auth/login") &&
    !path.startsWith("/auth/signup") &&
    !path.startsWith("/auth/refresh")
  ) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return request<T>(path, init, false);
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Auth
  ensureCsrf: () => ensureCsrfToken(),
  me: () => request<{ user: AuthUser }>("/auth/me"),
  signup: (payload: {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) =>
    request<{ user: AuthUser; redirectTo: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<{ user: AuthUser; redirectTo: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }),
  logoutAll: () => request<{ ok: boolean }>("/auth/logout-all", { method: "POST" }),
  forgotPassword: (email: string) =>
    request<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  resetPassword: (payload: {
    token: string;
    password: string;
    confirmPassword: string;
  }) =>
    request<{ ok: boolean; message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Goals & Portfolio
  getGoals: () => request<{ goals: Goal[] }>("/goals"),
  createGoal: (payload: Partial<Goal> & { title: string; prefix: string }) =>
    request<Goal>("/goals", { method: "POST", body: JSON.stringify(payload) }),
  updateGoal: (goalId: string, patch: Partial<Goal>) =>
    request<Goal>(`/goals/${encodeURIComponent(goalId)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  deleteGoal: (goalId: string) =>
    request<{ deleted: boolean; id: string }>(`/goals/${encodeURIComponent(goalId)}`, {
      method: "DELETE",
    }),
  createTicket: (goalId: string, payload: Partial<Ticket> & { title: string; phase: string }) =>
    request<{ ticket: Ticket; goal: Goal }>(
      `/goals/${encodeURIComponent(goalId)}/tickets`,
      { method: "POST", body: JSON.stringify(payload) }
    ),
  updateTicket: (goalId: string, ticketId: string, patch: Partial<Ticket>) =>
    request<{ ticket: Ticket; goal: Goal }>(
      `/goals/${encodeURIComponent(goalId)}/tickets/${encodeURIComponent(ticketId)}`,
      { method: "PATCH", body: JSON.stringify(patch) }
    ),
  deleteTicket: (goalId: string, ticketId: string) =>
    request<{ deleted: boolean; ticketId: string; goal: Goal }>(
      `/goals/${encodeURIComponent(goalId)}/tickets/${encodeURIComponent(ticketId)}`,
      { method: "DELETE" }
    ),
  exportPortfolio: () => request<PortfolioExport>("/portfolio/export"),
  importPortfolio: (payload: PortfolioExport) =>
    request<{ goals: Goal[] }>("/portfolio/import", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetPortfolio: () =>
    request<{ goals: Goal[] }>("/portfolio/reset", { method: "POST" }),
};
