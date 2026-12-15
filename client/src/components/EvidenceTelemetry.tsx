import React from "react";
import type { Goal, Ticket } from "../../../shared/types";

interface EvidenceTelemetryProps {
  goal: Goal;
  onSelectTicket: (ticket: Ticket) => void;
}

export const EvidenceTelemetry: React.FC<EvidenceTelemetryProps> = ({ goal, onSelectTicket }) => {
  const tks = goal.tickets || [];
  const doneTickets = tks.filter((t) => t.status === "Done");
  const withEv = tks.filter((t) => t.evidence && (t.evidence.url || t.evidence.metric || t.evidence.notes));
  const phases = Array.from(new Set([...(goal.phases || []), ...tks.map((t) => t.phase)]));

  const totalPoints = tks.reduce((acc, t) => acc + (Number(t.points) || 0), 0);
  const donePoints = doneTickets.reduce((acc, t) => acc + (Number(t.points) || 0), 0);
  const doneDays = doneTickets.reduce((acc, t) => acc + (Number(t.days) || 0), 0);
  const pct = tks.length ? Math.round((doneTickets.length / tks.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Top 4 Summary Metric Cards */}
      <div className="telemetry-cards-grid">
        <div className="telemetry-metric-card">
          <div className="telemetry-metric-head">
            <span>COMPLETED MILESTONES</span>
            <span style={{ color: "var(--status-done)", fontWeight: 800 }}>✓</span>
          </div>
          <div className="telemetry-metric-val mono">
            {doneTickets.length} / {tks.length}
          </div>
          <p className="telemetry-metric-sub">{pct}% of goal milestones verified</p>
        </div>

        <div className="telemetry-metric-card">
          <div className="telemetry-metric-head">
            <span>STORY POINTS BURNED</span>
            <span style={{ color: "var(--status-progress)", fontWeight: 800 }}>★</span>
          </div>
          <div className="telemetry-metric-val mono">{donePoints} pts</div>
          <p className="telemetry-metric-sub">Out of {totalPoints} total points</p>
        </div>

        <div className="telemetry-metric-card">
          <div className="telemetry-metric-head">
            <span>VERIFIED EVIDENCE ARTIFACTS</span>
            <span style={{ color: "var(--accent-primary)", fontWeight: 800 }}>⌘</span>
          </div>
          <div className="telemetry-metric-val mono">{withEv.length}</div>
          <p className="telemetry-metric-sub">Tickets with logged proof &amp; metrics</p>
        </div>

        <div className="telemetry-metric-card">
          <div className="telemetry-metric-head">
            <span>ESTIMATED DEEP-WORK HOURS</span>
            <span style={{ color: "var(--status-ready)", fontWeight: 800 }}>◷</span>
          </div>
          <div className="telemetry-metric-val mono">{Math.round(doneDays * 3.5)} hrs</div>
          <p className="telemetry-metric-sub">Based on 3.5 hrs/day focused execution</p>
        </div>
      </div>

      {/* Phase Progress & Evidence Vault */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "1.25rem",
          alignItems: "start",
        }}
      >
        {/* Epic / Phase Completion Velocity */}
        <div className="panel" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800 }}>Epic Completion Velocity</h2>
            <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
              Progress across {phases.length} phase{phases.length === 1 ? "" : "s"} for {goal.title}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {phases.map((p) => {
              const pTks = tks.filter((t) => t.phase === p);
              const pDone = pTks.filter((t) => t.status === "Done").length;
              const pPct = pTks.length ? Math.round((pDone / pTks.length) * 100) : 0;
              return (
                <div
                  key={p}
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.85rem",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.76rem",
                      fontWeight: 700,
                      marginBottom: "0.45rem",
                      gap: "0.5rem",
                    }}
                  >
                    <span>{p}</span>
                    <span className="mono">
                      {pDone}/{pTks.length} ({pPct}%)
                    </span>
                  </div>
                  <div className="segmented-bar">
                    <div className="seg-done" style={{ width: `${pPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {(goal.outcome || goal.emotion) && (
            <div style={{ paddingTop: "0.85rem", borderTop: "1px solid var(--border-subtle)" }}>
              <h3
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: "var(--text-secondary)",
                  marginBottom: "0.5rem",
                }}
              >
                Goal Outcome &amp; Drive
              </h3>
              {goal.outcome && (
                <p style={{ fontSize: "0.78rem", color: "var(--text-primary)", marginBottom: "0.35rem" }}>
                  <strong>Outcome:</strong> {goal.outcome}
                </p>
              )}
              {goal.emotion && (
                <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
                  <strong>Emotion Anchor:</strong> {goal.emotion}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Verified Evidence Vault */}
        <div className="panel">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.5rem",
              paddingBottom: "0.85rem",
              marginBottom: "0.9rem",
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            <div>
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800 }}>Verified Evidence Vault</h2>
              <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                Audit trail of links, benchmark metrics, and verification notes ({withEv.length})
              </p>
            </div>
            <span className="pill pill-accent mono">Live Portfolio Feed</span>
          </div>

          {withEv.length === 0 ? (
            <div
              style={{
                border: "1px dashed var(--border-strong)",
                borderRadius: "var(--radius-md)",
                padding: "2rem",
                textAlign: "center",
                color: "var(--text-secondary)",
                fontSize: "0.82rem",
              }}
            >
              No empirical evidence logged yet. Click any ticket on the Kanban board to record URLs, benchmark metrics, and verification notes.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem", maxHeight: "480px", overflowY: "auto", paddingRight: "0.25rem" }}>
              {withEv.map((t) => (
                <div key={t.id} className="ticket-card" onClick={() => onSelectTicket(t)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                    <div>
                      <span className="pill pill-accent mono">{t.id}</span>
                      <strong style={{ fontSize: "0.84rem", marginLeft: "0.4rem" }}>{t.title}</strong>
                    </div>
                    <span className="pill pill-success">{t.status}</span>
                  </div>
                  {t.evidence.metric && (
                    <div className="mono" style={{ fontSize: "0.76rem", color: "var(--status-done)" }}>
                      <strong>Measured KPI:</strong> {t.evidence.metric}
                    </div>
                  )}
                  {t.evidence.url && (
                    <div className="mono" style={{ fontSize: "0.74rem", color: "var(--accent-primary)" }}>
                      {t.evidence.url}
                    </div>
                  )}
                  {t.evidence.notes && (
                    <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{t.evidence.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
