import React from "react";
import type { Goal, Ticket } from "../../../shared/types";

interface TimelineRoadmapProps {
  goal: Goal;
  onSelectTicket: (ticket: Ticket) => void;
}

export const TimelineRoadmap: React.FC<TimelineRoadmapProps> = ({ goal, onSelectTicket }) => {
  const tickets = goal.tickets || [];
  const phases = Array.from(new Set([...(goal.phases || []), ...tickets.map((t) => t.phase)]));

  return (
    <div className="panel">
      <div style={{ marginBottom: "1.35rem", paddingBottom: "1rem", borderBottom: "1px solid var(--border-subtle)" }}>
        <span className="pill pill-accent mono">{goal.timeframe}</span>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginTop: "0.35rem" }}>
          {goal.title} — Master Execution Roadmap
        </h2>
        <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
          {goal.outcome}
        </p>
      </div>

      {phases.map((phase) => {
        const pTickets = tickets.filter((t) => t.phase === phase);
        const done = pTickets.filter((t) => t.status === "Done").length;
        const days = pTickets.reduce((sum, t) => sum + (Number(t.days) || 0), 0);
        return (
          <div key={phase} className="phase-block">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 800 }}>{phase}</h3>
              <div style={{ display: "flex", gap: "0.4rem" }}>
                <span className="pill mono">{days} Sprint Days</span>
                <span className="pill pill-success mono">
                  {done}/{pTickets.length} Done
                </span>
              </div>
            </div>

            <div className="phase-tickets-grid">
              {pTickets.map((t) => (
                <div key={t.id} className="ticket-card" onClick={() => onSelectTicket(t)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="mono" style={{ fontSize: "0.74rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                      {t.id} • {t.timeline || ""}
                    </span>
                    <span className={`pill ${t.status === "Done" ? "pill-success" : ""}`}>{t.status}</span>
                  </div>
                  <div className="ticket-title">{t.title}</div>
                  <p style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                    <strong>Measurable:</strong> {t.smarter?.measurable || "—"}
                  </p>
                  <div style={{ fontSize: "0.7rem", color: "var(--accent-primary)", fontWeight: 700 }}>
                    Time-bound: {t.days} Days • Inspect SMARTER →
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
