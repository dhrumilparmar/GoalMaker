import React, { useEffect, useState } from "react";
import type { Goal, Ticket, TicketStatus } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { notify } from "../utils/notify";
import { ConfirmDialog } from "./ConfirmDialog";

interface TicketDetailModalProps {
  goal: Goal;
  ticket: Ticket | null;
  onClose: () => void;
}

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: "Backlog", label: "Backlog" },
  { value: "Ready", label: "Ready for Sprint" },
  { value: "In Progress", label: "In Progress" },
  { value: "In Review", label: "Evidence Review" },
  { value: "Done", label: "Done (Verified)" },
];

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({ goal, ticket, onClose }) => {
  const { updateTicket, deleteTicket } = usePortfolio();
  const [newSubtask, setNewSubtask] = useState("");
  const [url, setUrl] = useState("");
  const [metric, setMetric] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (ticket) {
      setUrl(ticket.evidence?.url || "");
      setMetric(ticket.evidence?.metric || "");
      setNotes(ticket.evidence?.notes || "");
      setNewSubtask("");
    }
  }, [ticket]);

  useEffect(() => {
    if (!ticket || confirmDeleteOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ticket, confirmDeleteOpen, onClose]);

  if (!ticket) return null;

  const handleStatusChange = async (status: TicketStatus) => {
    try {
      await updateTicket(goal.id, ticket.id, { status });
      notify.success(`Updated ${ticket.id} → ${status}`);
    } catch (err) {
      notify.fromError(err, "Failed to update ticket status");
    }
  };

  const handleToggleSubtask = async (idx: number) => {
    const updated = (ticket.subtasks || []).map((st, i) =>
      i === idx ? { ...st, done: !st.done } : st
    );
    try {
      await updateTicket(goal.id, ticket.id, { subtasks: updated });
    } catch (err) {
      notify.fromError(err, "Failed to update subtask");
    }
  };

  const handleAddSubtask = async () => {
    if (!newSubtask.trim()) return;
    const updated = [...(ticket.subtasks || []), { text: newSubtask.trim(), done: false }];
    try {
      await updateTicket(goal.id, ticket.id, { subtasks: updated });
      setNewSubtask("");
      notify.success(`Added subtask to ${ticket.id}`);
    } catch (err) {
      notify.fromError(err, "Failed to add subtask");
    }
  };

  const handleSaveEvidence = async () => {
    try {
      await updateTicket(goal.id, ticket.id, {
        evidence: { url: url.trim(), metric: metric.trim(), notes: notes.trim() },
      });
      notify.success(`Saved empirical evidence for ${ticket.id}`);
    } catch (err) {
      notify.fromError(err, "Failed to save evidence");
    }
  };

  const handleConfirmDelete = async () => {
    setConfirmDeleteOpen(false);
    try {
      await deleteTicket(goal.id, ticket.id);
      onClose();
    } catch (err) {
      notify.fromError(err, "Failed to delete ticket");
    }
  };

  const subs = ticket.subtasks || [];
  const doneSubs = subs.filter((s) => s.done).length;

  const smarterFields: [string, string, string][] = [
    ["S", "Specific Deliverable", ticket.smarter.specific],
    ["M", "Measurable KPI", ticket.smarter.measurable],
    ["A", "Achievable Plan", ticket.smarter.achievable],
    ["R", "Relevant Value", ticket.smarter.relevant],
    ["T", "Time-Bound", ticket.smarter.timeBound || `${ticket.days} Days`],
    ["E", "Emotion Anchor", ticket.smarter.emotion],
    ["R", "Reviewed Proof", ticket.smarter.reviewed],
  ];

  return (
    <>
      <div
        className="modal-backdrop open"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="modal-dialog">
          <div className="modal-header">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
              <span className="pill pill-accent mono">{ticket.id}</span>
              <span className="pill">{ticket.phase}</span>
              <span className="pill mono">
                {ticket.days} Days • {ticket.points} pts
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <select
                className="select"
                style={{ width: "auto", fontWeight: 700 }}
                value={ticket.status}
                onChange={(e) => void handleStatusChange(e.target.value as TicketStatus)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                className="btn btn-danger btn-icon"
                type="button"
                title="Delete Ticket"
                aria-label="Delete Ticket"
                onClick={() => setConfirmDeleteOpen(true)}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
              <button className="btn btn-icon" type="button" onClick={onClose} aria-label="Close">
                ✕
              </button>
            </div>
          </div>

          <div className="modal-body">
            <div>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800, lineHeight: 1.32 }}>{ticket.title}</h2>
              {ticket.fact && (
                <div
                  style={{
                    marginTop: "0.65rem",
                    padding: "0.7rem 0.9rem",
                    borderRadius: "var(--radius-md)",
                    background: "var(--accent-soft)",
                    border: "1px solid var(--accent-border)",
                    fontSize: "0.8rem",
                  }}
                >
                  <strong
                    style={{
                      color: "var(--accent-primary)",
                      textTransform: "uppercase",
                      fontSize: "0.7rem",
                      letterSpacing: "0.04em",
                    }}
                  >
                    Production Fact &amp; Industry Benchmark:
                  </strong>
                  <p style={{ marginTop: "0.2rem", color: "var(--text-primary)" }}>{ticket.fact}</p>
                </div>
              )}
            </div>

            <div className="modal-two-col">
              {/* Left Column: Full 7-Pillar SMARTER Breakdown */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <h4
                  style={{
                    fontSize: "0.76rem",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                    color: "var(--text-secondary)",
                  }}
                >
                  7-Pillar SMARTER Specification
                </h4>
                <div className="smarter-grid">
                  {smarterFields.map(([letter, title, val], idx) => (
                    <div key={`${letter}-${idx}`} className="smarter-card">
                      <div style={{ display: "flex", alignItems: "center", marginBottom: "0.3rem" }}>
                        <span className="smarter-badge">{letter}</span>
                        <strong style={{ fontSize: "0.74rem", color: "var(--text-primary)" }}>{title}</strong>
                      </div>
                      <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)", lineHeight: 1.4 }}>
                        {val || "—"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Subtasks Checklist & Empirical Evidence Log */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <div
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
                      alignItems: "center",
                      marginBottom: "0.55rem",
                    }}
                  >
                    <h4 style={{ fontSize: "0.78rem", fontWeight: 800 }}>Execution Subtasks</h4>
                    <span className="mono" style={{ fontSize: "0.72rem", color: "var(--status-done)", fontWeight: 700 }}>
                      {doneSubs}/{subs.length}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    {subs.length === 0 ? (
                      <p style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>No subtasks yet.</p>
                    ) : (
                      subs.map((st, idx) => (
                        <label
                          key={idx}
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.5rem",
                            fontSize: "0.78rem",
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={st.done}
                            onChange={() => void handleToggleSubtask(idx)}
                            style={{ marginTop: "0.18rem" }}
                          />
                          <span
                            style={{
                              textDecoration: st.done ? "line-through" : "none",
                              color: st.done ? "var(--text-muted)" : "inherit",
                            }}
                          >
                            {st.text}
                          </span>
                        </label>
                      ))
                    )}
                  </div>

                  <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.6rem" }}>
                    <input
                      type="text"
                      className="input"
                      placeholder="Add verification subtask..."
                      value={newSubtask}
                      onChange={(e) => setNewSubtask(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void handleAddSubtask();
                        }
                      }}
                    />
                    <button type="button" className="btn" onClick={() => void handleAddSubtask()}>
                      + Add
                    </button>
                  </div>
                </div>

                <div
                  style={{
                    background: "var(--bg-elevated)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    padding: "0.85rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.6rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h4 style={{ fontSize: "0.78rem", fontWeight: 800 }}>Empirical Evidence &amp; Proof Log</h4>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>Gate for Done</span>
                  </div>
                  <div>
                    <label className="form-label">Repository / PR / Artifact URL</label>
                    <input
                      type="url"
                      className="input mono"
                      placeholder="https://github.com/..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label">Measured KPI / Benchmark Output</label>
                    <input
                      type="text"
                      className="input mono"
                      placeholder="e.g., p99=118ms, 0 CVEs, 100% idempotent"
                      value={metric}
                      onChange={(e) => setMetric(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label">CLI Output / Architecture Notes</label>
                    <textarea
                      className="textarea"
                      rows={3}
                      placeholder="Paste benchmark results, lessons learned, or verification proof..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => void handleSaveEvidence()}
                    style={{ width: "100%" }}
                  >
                    Save Evidence Artifact
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete SMARTER Ticket"
        message={`Delete ticket ${ticket.id} ("${ticket.title}") from ${goal.title}?`}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </>
  );
};
