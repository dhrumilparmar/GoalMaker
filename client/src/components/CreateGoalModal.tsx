import React, { useEffect, useState } from "react";
import type { Ticket } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { notify } from "../utils/notify";

interface CreateGoalModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (goalId: string) => void;
}

const ACCENT_PALETTE = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9"];

export const CreateGoalModal: React.FC<CreateGoalModalProps> = ({ open, onClose, onCreated }) => {
  const { goals, createGoal } = usePortfolio();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Cloud & AI Infrastructure");
  const [timeframe, setTimeframe] = useState("");
  const [startDate, setStartDate] = useState("2026-12-07");
  const [prefix, setPrefix] = useState("");
  const [outcome, setOutcome] = useState("");
  const [emotion, setEmotion] = useState("");
  const [phasesInput, setPhasesInput] = useState(
    "Phase 1: Foundations, Phase 2: Core Build, Phase 3: Scale & Benchmark"
  );
  const [seedMode, setSeedMode] = useState<"starter3" | "empty">("starter3");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prefix.trim()) {
      notify.warning("Goal Title and Ticket Key Prefix are required");
      return;
    }

    const cleanPrefix = prefix
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
    if (!cleanPrefix) {
      notify.warning("Ticket Key Prefix must contain letters or numbers");
      return;
    }

    const phases = phasesInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const finalPhases = phases.length ? phases : ["Phase 1: Foundations", "Phase 2: Core Build"];

    const starterTickets: Ticket[] =
      seedMode === "starter3"
        ? finalPhases.slice(0, 3).map((phaseName, idx) => ({
            id: `${cleanPrefix}-${101 + idx}`,
            phase: phaseName,
            timeline: `Sprint ${idx + 1}`,
            days: 3,
            points: 5,
            priority: idx === 0 ? "Critical" : "High",
            status: idx === 0 ? "Ready" : "Backlog",
            title: `${phaseName.replace(/^Phase \d+:\s*/i, "")} Core Deliverable in 3 Days`,
            fact: "Starter SMARTER milestone generated to enforce immediate time-boxed execution.",
            smarter: {
              specific: `Complete foundational deliverable for ${phaseName}.`,
              measurable: "100% automated tests passing + reproducible README.",
              achievable: "3 days × 3.5 hrs/day focused execution.",
              relevant: `Directly advances ${title.trim()}.`,
              timeBound: "3 Days",
              emotion: "Momentum from turning a complex ambition into shipped code.",
              reviewed: "Git commit + verification screenshot or benchmark log.",
            },
            subtasks: [
              { text: "Define architecture & baseline acceptance criteria", done: false },
              { text: "Implement core artifact & log empirical evidence", done: false },
            ],
            evidence: { url: "", metric: "", notes: "" },
          }))
        : [];

    const accentColor = ACCENT_PALETTE[goals.length % ACCENT_PALETTE.length];

    try {
      setSubmitting(true);
      const created = await createGoal({
        title: title.trim(),
        category,
        accentColor,
        timeframe: timeframe.trim() || "4 Months / 16 Weeks",
        startDate,
        targetDate: "",
        prefix: cleanPrefix,
        status: "Active",
        outcome: outcome.trim(),
        emotion: emotion.trim(),
        phases: finalPhases,
        auditChecks: {},
        tickets: starterTickets,
      });
      setTitle("");
      setTimeframe("");
      setPrefix("");
      setOutcome("");
      setEmotion("");
      onClose();
      onCreated(created.id);
    } catch (err) {
      notify.fromError(err, "Failed to create goal");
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
            <span className="pill pill-accent mono">NEW PORTFOLIO GOAL</span>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 800, marginTop: "0.25rem" }}>
              Create SMARTER Goal &amp; Dedicated Jira Board
            </h3>
          </div>
          <button className="btn btn-icon" type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="modal-body" onSubmit={(e) => void handleSubmit(e)}>
          <div className="form-grid-2">
            <div>
              <label className="form-label">Goal Title *</label>
              <input
                type="text"
                className="input"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Principal Rust & Distributed Storage Engineer"
              />
            </div>
            <div>
              <label className="form-label">Category / Track *</label>
              <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Cloud & AI Infrastructure">Cloud &amp; AI Infrastructure</option>
                <option value="Systems & Distributed Engineering">Systems &amp; Distributed Engineering</option>
                <option value="Quantitative & Low-Latency Trading">Quantitative &amp; Low-Latency Trading</option>
                <option value="Security & Platform Architecture">Security &amp; Platform Architecture</option>
                <option value="Product & Full-Stack Engineering">Product &amp; Full-Stack Engineering</option>
              </select>
            </div>
          </div>

          <div className="form-grid-3">
            <div>
              <label className="form-label">Timeframe Label *</label>
              <input
                type="text"
                className="input"
                required
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                placeholder="e.g., 4 Months / 16 Weeks"
              />
            </div>
            <div>
              <label className="form-label">Start Date *</label>
              <input
                type="date"
                className="input"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Ticket Key Prefix *</label>
              <input
                type="text"
                className="input mono"
                required
                maxLength={6}
                value={prefix}
                onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                placeholder="e.g., RST"
              />
            </div>
          </div>

          <div>
            <label className="form-label">Target Role / Measurable Outcome *</label>
            <input
              type="text"
              className="input"
              required
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              placeholder="e.g., Build and benchmark a Raft-replicated key-value store in Rust capable of 120k ops/sec."
            />
          </div>

          <div>
            <label className="form-label">Emotion / Intrinsic Driver ("Why this matters") *</label>
            <input
              type="text"
              className="input"
              required
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              placeholder="e.g., Deep mastery of systems internals—fearless debugging race conditions and network partitions."
            />
          </div>

          <div className="form-grid-2">
            <div>
              <label className="form-label">Phase Names (Comma-separated)</label>
              <input
                type="text"
                className="input"
                value={phasesInput}
                onChange={(e) => setPhasesInput(e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Starter Milestone Seed</label>
              <select
                className="select"
                value={seedMode}
                onChange={(e) => setSeedMode(e.target.value as "starter3" | "empty")}
              >
                <option value="starter3">Auto-generate 3 SMARTER Starter Tickets (1 per Phase)</option>
                <option value="empty">Start with Empty Kanban Board</option>
              </select>
            </div>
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
              {submitting ? "Creating..." : "Create Goal & Open Kanban →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
