import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Ticket } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { KanbanBoard } from "../components/KanbanBoard";
import { TimelineRoadmap } from "../components/TimelineRoadmap";
import { EvidenceTelemetry } from "../components/EvidenceTelemetry";
import { WeeklyAudit } from "../components/WeeklyAudit";
import { CreateTicketModal } from "../components/CreateTicketModal";
import { TicketDetailModal } from "../components/TicketDetailModal";

type TrackerTab = "kanban" | "roadmap" | "telemetry" | "audit";

export const TrackerView: React.FC = () => {
  const { goalId } = useParams<{ goalId: string }>();
  const navigate = useNavigate();
  const { goals, loading, theme, toggleTheme } = usePortfolio();

  const [activeTab, setActiveTab] = useState<TrackerTab>("kanban");
  const [search, setSearch] = useState("");
  const [phaseFilter, setPhaseFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [createTicketOpen, setCreateTicketOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const goal = goals.find((g) => g.id === goalId);

  if (loading && !goal) {
    return (
      <main className="main-area container">
        <div className="panel" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
          Loading goal tracker...
        </div>
      </main>
    );
  }

  if (!goal) {
    return (
      <main className="main-area container">
        <div className="panel" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Goal not found</h2>
          <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "0.35rem" }}>
            The requested goal board could not be found in your portfolio.
          </p>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => navigate("/goals")}
            style={{ marginTop: "1rem" }}
          >
            ← All Goals
          </button>
        </div>
      </main>
    );
  }

  const tks = goal.tickets || [];
  const doneTickets = tks.filter((t) => t.status === "Done");
  const wipTickets = tks.filter((t) => t.status === "In Progress" || t.status === "In Review");
  const totalDays = tks.reduce((acc, t) => acc + (Number(t.days) || 0), 0);
  const doneDays = doneTickets.reduce((acc, t) => acc + (Number(t.days) || 0), 0);
  const evCount = tks.filter((t) => t.evidence && (t.evidence.url || t.evidence.metric || t.evidence.notes)).length;
  const pct = tks.length ? Math.round((doneTickets.length / tks.length) * 100) : 0;
  const phases = Array.from(new Set([...(goal.phases || []), ...tks.map((t) => t.phase)]));
  const selectedTicket: Ticket | null = tks.find((t) => t.id === selectedTicketId) || null;

  const resetFilters = () => {
    setSearch("");
    setPhaseFilter("ALL");
    setPriorityFilter("ALL");
  };

  return (
    <>
      {/* Persistent Top Command Bar with Breadcrumb, Tabs & Actions */}
      <header className="topbar">
        <div className="container">
          <div className="topbar-inner">
            <div className="brand-cluster">
              <button className="breadcrumb-link" type="button" onClick={() => navigate("/goals")}>
                ← All Goals
              </button>
              <div
                className="brand-logo"
                style={{
                  background: `linear-gradient(135deg, ${goal.accentColor || "#4f46e5"}, #3b82f6)`,
                }}
                aria-hidden="true"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="breadcrumb-bar">
                  <span className="pill pill-accent mono">{goal.prefix}</span>
                  <h1
                    style={{
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: "380px",
                    }}
                  >
                    {goal.title}
                  </h1>
                </div>
                <p style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                  {goal.timeframe || "Active Sprint"}
                  {goal.startDate ? ` • ${goal.startDate}` : ""}
                  {goal.targetDate ? ` – ${goal.targetDate}` : ""}
                  {goal.category ? ` • ${goal.category}` : ""}
                </p>
              </div>
            </div>

            <nav className="subnav-tabs" role="tablist" aria-label="Goal Tracker Views">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "kanban"}
                className={`subnav-btn ${activeTab === "kanban" ? "active" : ""}`}
                onClick={() => setActiveTab("kanban")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="5" height="18" rx="1" />
                  <rect x="10" y="3" width="5" height="12" rx="1" />
                  <rect x="17" y="3" width="5" height="15" rx="1" />
                </svg>
                Jira Kanban
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "roadmap"}
                className={`subnav-btn ${activeTab === "roadmap" ? "active" : ""}`}
                onClick={() => setActiveTab("roadmap")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="8" y1="6" x2="21" y2="6" />
                  <line x1="8" y1="12" x2="21" y2="12" />
                  <line x1="8" y1="18" x2="21" y2="18" />
                  <circle cx="4" cy="6" r="1.5" />
                  <circle cx="4" cy="12" r="1.5" />
                  <circle cx="4" cy="18" r="1.5" />
                </svg>
                SMARTER Roadmap
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "telemetry"}
                className={`subnav-btn ${activeTab === "telemetry" ? "active" : ""}`}
                onClick={() => setActiveTab("telemetry")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                Evidence &amp; Telemetry
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "audit"}
                className={`subnav-btn ${activeTab === "audit" ? "active" : ""}`}
                onClick={() => setActiveTab("audit")}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
                SMARTER &amp; Weekly Audit
              </button>
            </nav>

            <div className="header-actions">
              <button className="btn btn-primary" type="button" onClick={() => setCreateTicketOpen(true)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Create Ticket
              </button>
              <button
                className="btn btn-icon"
                type="button"
                onClick={toggleTheme}
                title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
                aria-label="Toggle Light/Dark Mode"
              >
                {theme === "dark" ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Global KPI Telemetry Ribbon */}
      <section className="kpi-ribbon">
        <div className="container">
          <div className="telemetry-strip">
            <div className="telemetry-metrics">
              <div className="telemetry-item">
                <span>Overall Completion:</span>
                <div className="telemetry-progress" aria-label={`Overall completion ${pct}%`}>
                  <div className="telemetry-progress-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="mono" style={{ fontWeight: 700, color: "var(--accent-primary)" }}>
                  {pct}%
                </span>
              </div>

              <div className="telemetry-item">
                <span className="telemetry-dot" style={{ background: "var(--status-done)" }} />
                <span>Verified Done:</span>
                <span className="mono" style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                  {doneTickets.length}/{tks.length}
                </span>
              </div>

              <div className="telemetry-item">
                <span className="telemetry-dot" style={{ background: "var(--status-progress)" }} />
                <span>Active WIP:</span>
                <span className="mono" style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                  {wipTickets.length}
                </span>
              </div>

              <div className="telemetry-item">
                <span className="telemetry-dot" style={{ background: "var(--status-ready)" }} />
                <span>Sprint Days Logged:</span>
                <span className="mono" style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                  {doneDays} / {totalDays} Days
                </span>
              </div>
            </div>

            <div className="telemetry-target">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <span>
                Outcome Target:{" "}
                <strong style={{ color: "var(--text-primary)" }}>
                  {goal.outcome || goal.category || "SMARTER Execution"}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tracker Area */}
      <main className="main-area container">
        {activeTab === "kanban" && (
          <div className="toolbar-panel">
            <div className="toolbar" style={{ marginBottom: 0 }}>
              <div className="toolbar-group" style={{ flex: 1 }}>
                <input
                  type="text"
                  className="input"
                  style={{ maxWidth: "250px" }}
                  placeholder="Search ticket ID, skill, KPI..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="select"
                  style={{ width: "auto" }}
                  value={phaseFilter}
                  onChange={(e) => setPhaseFilter(e.target.value)}
                >
                  <option value="ALL">All Phases (Epics)</option>
                  {phases.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  style={{ width: "auto" }}
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="ALL">All Priorities</option>
                  <option value="Critical">Critical (P0)</option>
                  <option value="High">High (P1)</option>
                  <option value="Medium">Medium (P2)</option>
                  <option value="Low">Low (P3)</option>
                </select>
              </div>

              <div className="toolbar-group" style={{ justifyContent: "flex-end", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                <span>Click any ticket for SMARTER &amp; Evidence</span>
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--accent-primary)",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "0.75rem",
                  }}
                >
                  Reset Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "kanban" && (
          <KanbanBoard
            goal={goal}
            search={search}
            phaseFilter={phaseFilter}
            priorityFilter={priorityFilter}
            onSelectTicket={(t) => setSelectedTicketId(t.id)}
          />
        )}
        {activeTab === "roadmap" && (
          <TimelineRoadmap goal={goal} onSelectTicket={(t) => setSelectedTicketId(t.id)} />
        )}
        {activeTab === "telemetry" && (
          <EvidenceTelemetry goal={goal} onSelectTicket={(t) => setSelectedTicketId(t.id)} />
        )}
        {activeTab === "audit" && <WeeklyAudit goal={goal} />}
      </main>

      <CreateTicketModal
        open={createTicketOpen}
        goal={goal}
        onClose={() => setCreateTicketOpen(false)}
      />

      <TicketDetailModal
        goal={goal}
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
      />
    </>
  );
};
