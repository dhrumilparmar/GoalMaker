import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Goal } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/client";
import { notify } from "../utils/notify";
import { CreateGoalModal } from "../components/CreateGoalModal";
import { ConfirmDialog } from "../components/ConfirmDialog";
import "../styles/dashboard.css";

type SortMode = "default" | "progress-desc" | "progress-asc" | "tickets-desc";

interface ConfirmState {
  title: string;
  message: string;
  onConfirm: () => Promise<void> | void;
}

export const PortfolioView: React.FC = () => {
  const { user, logout, logoutAll } = useAuth();
  const { goals, loading, error, theme, toggleTheme, deleteGoal, importPortfolio, resetPortfolio } =
    usePortfolio();
  const navigate = useNavigate();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortMode, setSortMode] = useState<SortMode>("default");
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allTickets = goals.flatMap((g) => g.tickets || []);
  const doneTickets = allTickets.filter((t) => t.status === "Done");
  const inProgressTickets = allTickets.filter((t) => t.status === "In Progress" || t.status === "In Review");
  const evidenceCount = allTickets.filter(
    (t) => t.evidence && (t.evidence.url || t.evidence.metric || t.evidence.notes)
  ).length;
  const pct = allTickets.length ? Math.round((doneTickets.length / allTickets.length) * 100) : 0;

  const filteredGoals = useMemo(() => {
    const q = search.toLowerCase().trim();
    const enriched = goals.map((g) => {
      const tks = g.tickets || [];
      const done = tks.filter((t) => t.status === "Done").length;
      const gPct = tks.length ? Math.round((done / tks.length) * 100) : 0;
      const computedStatus = gPct === 100 && tks.length > 0 ? "Completed" : g.status || "Active";
      return { goal: g, pct: gPct, done, total: tks.length, computedStatus };
    });

    const filtered = enriched.filter(({ goal, computedStatus }) => {
      if (statusFilter !== "ALL" && computedStatus !== statusFilter) return false;
      if (q) {
        const hay = `${goal.title} ${goal.category} ${goal.outcome} ${goal.timeframe} ${goal.prefix}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === "progress-desc") filtered.sort((a, b) => b.pct - a.pct);
    if (sortMode === "progress-asc") filtered.sort((a, b) => a.pct - b.pct);
    if (sortMode === "tickets-desc") filtered.sort((a, b) => b.total - a.total);

    return filtered;
  }, [goals, search, statusFilter, sortMode]);

  const downloadJSON = (obj: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportAll = async () => {
    try {
      const data = await api.exportPortfolio();
      downloadJSON(data, `smarter-goals-portfolio-${new Date().toISOString().slice(0, 10)}.json`);
      notify.success("Exported complete multi-goal portfolio JSON");
    } catch (err) {
      notify.fromError(err, "Failed to export portfolio");
    }
  };

  const handleExportSingleGoal = (goal: Goal) => {
    downloadJSON({ goals: [goal] }, `goal-${goal.prefix.toLowerCase()}-${goal.id}.json`);
    notify.success(`Exported "${goal.title}" JSON`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importPortfolio(parsed);
    } catch (err) {
      notify.fromError(err, "Invalid JSON backup file");
    } finally {
      e.target.value = "";
    }
  };

  const handleDeleteGoal = (goal: Goal) => {
    setConfirmState({
      title: "Delete Goal & Board",
      message: `Are you sure you want to delete "${goal.title}" and all ${goal.tickets?.length || 0} of its SMARTER tickets?`,
      onConfirm: async () => {
        setConfirmState(null);
        try {
          await deleteGoal(goal.id);
        } catch (err) {
          notify.fromError(err, "Failed to delete goal");
        }
      },
    });
  };

  const handleResetAll = () => {
    setConfirmState({
      title: "Reset Portfolio to Default",
      message: "This will restore the 3 pre-loaded SMARTER goals (Cloud/AI, Trading, Distributed Rust) and overwrite custom edits in MongoDB. Continue?",
      onConfirm: async () => {
        setConfirmState(null);
        try {
          await resetPortfolio();
        } catch (err) {
          notify.fromError(err, "Failed to reset portfolio");
        }
      },
    });
  };

  return (
    <div className="dashboard-shell">
      {/* Frosted Glass Command Bar */}
      <header className="dash-topbar">
        <div className="dash-container">
          <div className="dash-topbar-inner">
            <div className="dash-brand">
              <div className="dash-brand-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div>
                <div className="dash-brand-title-row">
                  <span className="dash-pill dash-pill-accent mono">SMARTER OS</span>
                  <h1 className="dash-brand-title">Goal Command Center &amp; Jira Kanban Portfolio</h1>
                </div>
                <p className="dash-brand-sub">
                  Select any goal card to open its dedicated SMARTER Kanban board &amp; telemetry tracker
                </p>
              </div>
            </div>

            <div className="dash-actions">
              <button className="dash-btn dash-btn-primary" type="button" onClick={() => setWizardOpen(true)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Create New Goal
              </button>
              <button
                className="dash-btn dash-btn-icon"
                type="button"
                onClick={toggleTheme}
                title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
                aria-label="Toggle Light/Dark Mode"
              >
                {theme === "dark" ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
              <button
                className="dash-btn dash-btn-icon"
                type="button"
                onClick={handleResetAll}
                title="Reset Portfolio to Default"
                aria-label="Reset Portfolio to Default"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
              </button>
              {user && (
                <>
                  <button
                    className="dash-btn"
                    type="button"
                    onClick={() => void logout()}
                    title={`Signed in as ${user.username} (${user.email})`}
                  >
                    Logout ({user.username})
                  </button>
                  <button
                    className="dash-btn"
                    type="button"
                    onClick={() => void logoutAll()}
                    title="Revoke all active sessions across every device"
                  >
                    Sign Out All
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Glassmorphic KPI Telemetry Strip */}
      <section className="dash-kpi-section" aria-label="Portfolio telemetry summary">
        <div className="dash-container">
          <div className="dash-kpi-grid">
            <div className="dash-kpi-card">
              <div className="dash-kpi-top">
                <span className="dash-kpi-label">Portfolio Goals</span>
                <span className="dash-kpi-icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </span>
              </div>
              <div className="dash-kpi-bottom">
                <span className="dash-kpi-val">{goals.length} Tracked</span>
                <span className="dash-pill dash-pill-accent mono">ACTIVE</span>
              </div>
            </div>

            <div className="dash-kpi-card">
              <div className="dash-kpi-top">
                <span className="dash-kpi-label">Milestone Completion</span>
                <span className="dash-kpi-icon success" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              </div>
              <div className="dash-kpi-bottom">
                <span className="dash-kpi-val">{pct}%</span>
                <span className="dash-pill dash-pill-success mono">
                  {doneTickets.length}/{allTickets.length} VERIFIED
                </span>
              </div>
            </div>

            <div className="dash-kpi-card">
              <div className="dash-kpi-top">
                <span className="dash-kpi-label">Active In-Progress WIP</span>
                <span className="dash-kpi-icon warn" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </span>
              </div>
              <div className="dash-kpi-bottom">
                <span className="dash-kpi-val">{inProgressTickets.length} Tickets</span>
                <span className="dash-pill dash-pill-warn mono">SPRINT</span>
              </div>
            </div>

            <div className="dash-kpi-card">
              <div className="dash-kpi-top">
                <span className="dash-kpi-label">Empirical Evidence</span>
                <span className="dash-kpi-icon teal" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                </span>
              </div>
              <div className="dash-kpi-bottom">
                <span className="dash-kpi-val">{evidenceCount} Artifacts</span>
                <span className="dash-pill mono">PROOFS</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Portfolio Area */}
      <main className="dash-main dash-container">
        {error && (
          <div className="dash-empty-panel" style={{ borderColor: "var(--danger)", marginBottom: "1rem", padding: "1rem 1.25rem", textAlign: "left" }}>
            <strong style={{ color: "var(--danger)" }}>API / MongoDB Error:</strong> {error}
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="dash-toolbar">
          <div className="dash-toolbar-filters">
            <div className="dash-search-wrap">
              <svg
                className="dash-search-icon"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="dash-input"
                placeholder="Search goals, roles, skills, or tags..."
                aria-label="Search goals"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="dash-select"
              aria-label="Filter goals by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Goal Statuses</option>
              <option value="Active">Active Sprints</option>
              <option value="Planning">Planning / Queued</option>
              <option value="Completed">Completed (100%)</option>
            </select>
            <select
              className="dash-select"
              aria-label="Sort goals"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
            >
              <option value="default">Sort: Priority Order</option>
              <option value="progress-desc">Sort: Highest Completion %</option>
              <option value="progress-asc">Sort: Lowest Completion %</option>
              <option value="tickets-desc">Sort: Most Milestones</option>
            </select>
          </div>
          <div className="dash-toolbar-backup">
            <button
              className="dash-btn"
              type="button"
              onClick={() => void handleExportAll()}
              title="Download complete multi-goal backup"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export JSON
            </button>
            <button
              className="dash-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Restore workspace from JSON file"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: "none" }}
              onChange={(e) => void handleImportFile(e)}
            />
          </div>
        </div>

        {/* Goals Portfolio Grid */}
        {loading ? (
          <div className="dash-empty-panel">
            Loading SMARTER Goals Portfolio...
          </div>
        ) : filteredGoals.length === 0 ? (
          <div className="dash-goals-grid">
            <div className="dash-empty-panel">
              <h2 style={{ fontSize: "1.08rem", fontWeight: 700 }}>No Matching Goals Found</h2>
              <p style={{ fontSize: "0.84rem", color: "var(--dash-text-muted)", margin: "0.45rem 0 1.1rem" }}>
                Create a new SMARTER Goal or clear your active search filters.
              </p>
              <button className="dash-btn dash-btn-primary" type="button" onClick={() => setWizardOpen(true)}>
                + Create New Goal
              </button>
            </div>
          </div>
        ) : (
          <div className="dash-goals-grid">
            {filteredGoals.map(({ goal: g, pct: gPct, computedStatus }) => {
              const tks = g.tickets || [];
              const total = Math.max(tks.length, 1);
              const cDone = tks.filter((t) => t.status === "Done").length;
              const cRev = tks.filter((t) => t.status === "In Review").length;
              const cProg = tks.filter((t) => t.status === "In Progress").length;
              const cReady = tks.filter((t) => t.status === "Ready").length;
              const cBack = tks.filter((t) => t.status === "Backlog").length;
              const evCount = tks.filter(
                (t) => t.evidence && (t.evidence.url || t.evidence.metric || t.evidence.notes)
              ).length;

              const nextTicket =
                tks.find((t) => t.status === "In Progress") ||
                tks.find((t) => t.status === "Ready") ||
                tks.find((t) => t.status !== "Done");

              const statusClass =
                computedStatus === "Completed"
                  ? "dash-pill-success"
                  : computedStatus === "Active"
                    ? "dash-pill-accent"
                    : "dash-pill-warn";

              const openGoal = () => navigate(`/tracker/${encodeURIComponent(g.id)}`);

              return (
                <article
                  key={g.id}
                  className="dash-goal-card"
                  role="button"
                  tabIndex={0}
                  onClick={openGoal}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openGoal();
                    }
                  }}
                >
                  <div className="dash-goal-accent" style={{ background: g.accentColor || "#6366f1" }} />
                  <div>
                    <div className="dash-goal-header">
                      <span className="dash-pill">{g.category}</span>
                      <div className="dash-badge-group">
                        <span className="dash-pill mono">{g.timeframe}</span>
                        <span className={`dash-pill ${statusClass}`}>{computedStatus}</span>
                      </div>
                    </div>

                    <h2 className="dash-goal-title">{g.title}</h2>
                    <p className="dash-goal-outcome">{g.outcome}</p>

                    {g.emotion && <div className="dash-goal-quote">“{g.emotion}”</div>}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {/* Segmented Kanban Distribution Progress */}
                    <div>
                      <div className="dash-progress-header">
                        <span style={{ fontWeight: 600, color: "var(--dash-text-secondary)" }}>Milestone Progress</span>
                        <span className="mono" style={{ fontWeight: 700, color: "var(--dash-accent)" }}>
                          {gPct}% ({cDone}/{tks.length})
                        </span>
                      </div>
                      <div
                        className="segmented-bar"
                        title={`Done: ${cDone} | Review: ${cRev} | In Progress: ${cProg} | Ready: ${cReady} | Backlog: ${cBack}`}
                      >
                        {cDone > 0 && <div className="seg-done" style={{ width: `${(cDone / total) * 100}%` }} />}
                        {cRev > 0 && <div className="seg-review" style={{ width: `${(cRev / total) * 100}%` }} />}
                        {cProg > 0 && <div className="seg-progress" style={{ width: `${(cProg / total) * 100}%` }} />}
                        {cReady > 0 && <div className="seg-ready" style={{ width: `${(cReady / total) * 100}%` }} />}
                        {cBack > 0 && <div className="seg-backlog" style={{ width: `${(cBack / total) * 100}%` }} />}
                      </div>
                    </div>

                    {/* Next Up Active Milestone */}
                    <div className="dash-next-box">
                      <div className="dash-next-meta">
                        <span style={{ fontWeight: 700, textTransform: "uppercase" }}>
                          {nextTicket ? `Next Up (${nextTicket.status})` : "All Milestones Completed"}
                        </span>
                        <span className="mono">{evCount} Evidence Logs</span>
                      </div>
                      <div className="dash-next-title">
                        {nextTicket ? (
                          <>
                            <span className="mono" style={{ color: "var(--dash-accent)" }}>
                              {nextTicket.id}:
                            </span>{" "}
                            {nextTicket.title}
                          </>
                        ) : (
                          "100% of SMARTER milestones verified!"
                        )}
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="dash-goal-footer" onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <button
                          className="dash-btn dash-btn-icon"
                          type="button"
                          title="Export Single Goal JSON"
                          aria-label={`Export ${g.title} JSON`}
                          onClick={() => handleExportSingleGoal(g)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                        </button>
                        <button
                          className="dash-btn dash-btn-danger dash-btn-icon"
                          type="button"
                          title="Delete Goal"
                          aria-label={`Delete ${g.title}`}
                          onClick={() => handleDeleteGoal(g)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          </svg>
                        </button>
                      </div>
                      <button
                        className="dash-btn dash-btn-primary"
                        type="button"
                        onClick={openGoal}
                      >
                        Open Jira Kanban →
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <CreateGoalModal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreated={(goalId) => navigate(`/tracker/${encodeURIComponent(goalId)}`)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ""}
        message={confirmState?.message || ""}
        onConfirm={() => void confirmState?.onConfirm()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};
