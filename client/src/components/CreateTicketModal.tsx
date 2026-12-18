import React, { useEffect, useState } from "react";
import type { Goal, TicketPriority } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { notify } from "../utils/notify";

interface CreateTicketModalProps {
  open: boolean;
  goal: Goal;
  onClose: () => void;
}

export const CreateTicketModal: React.FC<CreateTicketModalProps> = ({ open, goal, onClose }) => {
  const { createTicket } = usePortfolio();
  const [ticketId, setTicketId] = useState("");
  const [phase, setPhase] = useState(goal.phases[0] || "Phase 1: Execution");
  const [priority, setPriority] = useState<TicketPriority>("High");
  const [title, setTitle] = useState("");
  const [days, setDays] = useState(3);
  const [points, setPoints] = useState(5);
  const [timeline, setTimeline] = useState("Sprint Current");
  const [specific, setSpecific] = useState("");
  const [measurable, setMeasurable] = useState("");
  const [achievable, setAchievable] = useState("");
  const [relevant, setRelevant] = useState("");
  const [emotion, setEmotion] = useState("");
  const [reviewed, setReviewed] = useState("");
  const [fact, setFact] = useState("");
  const [subtasksText, setSubtasksText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const nextNum = 101 + (goal.tickets || []).length;
    setTicketId(`${goal.prefix}-${nextNum}`);
    setPhase(goal.phases[0] || "Phase 1: Execution");
  }, [open, goal.prefix, goal.phases, goal.tickets]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const uniquePhases = Array.from(
    new Set([...(goal.phases || []), ...(goal.tickets || []).map((t) => t.phase)])
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      notify.warning("Ticket title is required");
      return;
    }

    const subtasks = subtasksText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((text) => ({ text, done: false }));

    const cleanDays = Number(days) || 3;

    try {
      setSubmitting(true);
      await createTicket(goal.id, {
        id: ticketId.trim().toUpperCase() || undefined,
        phase: phase.trim() || "Phase 1: Execution",
        timeline: timeline.trim() || "Sprint Current",
        priority,
        status: "Backlog",
        days: cleanDays,
        points: Number(points) || 5,
        title: title.trim(),
        fact:
          fact.trim() ||
          "Custom SMARTER micro-milestone engineered for verifiable production evidence.",
        smarter: {
          specific: specific.trim(),
          measurable: measurable.trim(),
          achievable: achievable.trim() || `${cleanDays} days × 3.5 hrs/day focused execution`,
          relevant: relevant.trim() || `Advances ${goal.title}`,
          timeBound: `${cleanDays} Days`,
          emotion: emotion.trim(),
          reviewed: reviewed.trim(),
        },
        subtasks,
        evidence: { url: "", metric: "", notes: "" },
      });

      setTitle("");
      setSpecific("");
      setMeasurable("");
      setAchievable("");
      setRelevant("");
      setEmotion("");
      setReviewed("");
      setFact("");
      setSubtasksText("");
      onClose();
    } catch (err) {
      notify.fromError(err, "Failed to create ticket");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-md">
        <div className="modal-header">
          <div>
            <span className="pill pill-accent mono">{goal.prefix} • NEW TICKET</span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 800, marginTop: "0.25rem" }}>
              Add SMARTER Micro-Milestone
            </h3>
          </div>
          <button className="btn btn-icon" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="modal-body" onSubmit={(e) => void handleSubmit(e)}>
          <div className="form-grid-3">
            <div>
              <label className="form-label">Ticket ID *</label>
              <input
                type="text"
                className="input mono"
                required
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                placeholder="e.g., CLD-108"
              />
            </div>
            <div>
              <label className="form-label">Phase / Epic *</label>
              <select className="select" required value={phase} onChange={(e) => setPhase(e.target.value)}>
                {(uniquePhases.length ? uniquePhases : ["Phase 1: Execution"]).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Priority</label>
              <select
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TicketPriority)}
              >
                <option value="Critical">Critical (P0)</option>
                <option value="High">High (P1)</option>
                <option value="Medium">Medium (P2)</option>
                <option value="Low">Low (P3)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="form-label">Milestone Summary Title (Include Time-Bound Days) *</label>
            <input
              type="text"
              className="input"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Implement eBPF Packet Filtering & Latency Tracing in 4 Days"
            />
          </div>

          <div className="form-grid-3">
            <div>
              <label className="form-label">Duration (Days) *</label>
              <input
                type="number"
                className="input"
                min={1}
                max={21}
                required
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="form-label">Story Points *</label>
              <input
                type="number"
                className="input"
                min={1}
                max={21}
                required
                value={points}
                onChange={(e) => setPoints(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="form-label">Timeline Label</label>
              <input
                type="text"
                className="input"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="form-label">S — Specific Deliverable *</label>
              <textarea
                className="textarea"
                rows={2}
                required
                value={specific}
                onChange={(e) => setSpecific(e.target.value)}
                placeholder="Exact artifact, CLI script, architecture, or model to build..."
              />
            </div>
            <div>
              <label className="form-label">M — Measurable KPIs *</label>
              <textarea
                className="textarea"
                rows={2}
                required
                value={measurable}
                onChange={(e) => setMeasurable(e.target.value)}
                placeholder="Latency < 50ms, 0 CVEs, 100% idempotent apply..."
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="form-label">A — Achievable Daily Plan</label>
              <input
                type="text"
                className="input"
                value={achievable}
                onChange={(e) => setAchievable(e.target.value)}
                placeholder="3 days × 3.5 hrs/day focused execution"
              />
            </div>
            <div>
              <label className="form-label">R — Relevant Production Value</label>
              <input
                type="text"
                className="input"
                value={relevant}
                onChange={(e) => setRelevant(e.target.value)}
                placeholder="Directly maps to L5 production operations"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="form-label">E — Emotion / Confidence Anchor *</label>
              <input
                type="text"
                className="input"
                required
                value={emotion}
                onChange={(e) => setEmotion(e.target.value)}
                placeholder="How mastering this shifts your confidence..."
              />
            </div>
            <div>
              <label className="form-label">R — Reviewed (Verification Proof) *</label>
              <input
                type="text"
                className="input"
                required
                value={reviewed}
                onChange={(e) => setReviewed(e.target.value)}
                placeholder="Git repo commit + benchmark output log"
              />
            </div>
          </div>

          <div>
            <label className="form-label">Industry Benchmark Fact / Rationale</label>
            <input
              type="text"
              className="input"
              value={fact}
              onChange={(e) => setFact(e.target.value)}
              placeholder="e.g., Top-decile SRE teams enforce automated canary rollbacks under 30 seconds."
            />
          </div>

          <div>
            <label className="form-label">Subtasks (One per line)</label>
            <textarea
              className="textarea"
              rows={2}
              value={subtasksText}
              onChange={(e) => setSubtasksText(e.target.value)}
              placeholder={"Configure environment & baseline test\nImplement core feature & run load benchmark"}
            />
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
              paddingTop: "0.5rem",
              borderTop: "1px solid var(--border-subtle)",
            }}
          >
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Adding..." : "Add to Kanban Board"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
