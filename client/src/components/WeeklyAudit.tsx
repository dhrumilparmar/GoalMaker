import React from "react";
import type { Goal } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { notify } from "../utils/notify";

const WEEKLY_AUDIT_CHECKLIST = [
  { id: "w-1", text: "Every ticket moved to 'Done' has a verifiable GitHub commit, config file, or benchmark output logged." },
  { id: "w-2", text: "Zero manual 'ClickOps' or untracked configuration drift left outside version control." },
  { id: "w-3", text: "Measured quantitative KPIs (latency, throughput, VRAM, or test coverage) recorded in the Evidence Log." },
  { id: "w-4", text: "Cloud resources / GPU instances audited and terminated to stay within zero/target budget." },
  { id: "w-5", text: "Next week's 1–2 SMARTER tickets pulled into 'Ready for Sprint' with clear daily deep-work blocks." },
  { id: "w-6", text: "Documented a brief retrospective note on the biggest technical bottleneck solved this week." },
];

interface WeeklyAuditProps {
  goal: Goal;
}

const SMARTER_PILLARS = [
  {
    letter: "S",
    title: "Specific",
    color: "#3b82f6",
    bg: "rgba(59, 130, 246, 0.12)",
    desc: "Defines exact deliverables, tools, and scope to build—zero vague study tasks.",
  },
  {
    letter: "M",
    title: "Measurable",
    color: "#6366f1",
    bg: "rgba(99, 102, 241, 0.12)",
    desc: "Hard quantitative thresholds: latency, throughput, accuracy, test coverage, or completion metrics.",
  },
  {
    letter: "A",
    title: "Achievable",
    color: "#06b6d4",
    bg: "rgba(6, 182, 212, 0.12)",
    desc: "Scoped to realistic sprint chunks with clear prerequisites so momentum never stalls.",
  },
  {
    letter: "R",
    title: "Relevant",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.12)",
    desc: "Directly advances the goal's target outcome and real-world execution benchmarks.",
  },
  {
    letter: "T",
    title: "Time-bound",
    color: "#f59e0b",
    bg: "rgba(245, 158, 11, 0.12)",
    desc: "Fixed day-count boxing per ticket preventing perfectionism and endless scope creep.",
  },
  {
    letter: "E",
    title: "Emotion",
    color: "#f43f5e",
    bg: "rgba(244, 63, 94, 0.12)",
    desc: "Anchors the intrinsic motivation and confidence shift behind completing each milestone.",
  },
  {
    letter: "R",
    title: "Reviewed (Evidence Gate)",
    color: "#a855f7",
    bg: "rgba(168, 85, 247, 0.12)",
    desc: "No ticket enters Done without empirical proof: repository link, benchmark log, or verified artifact.",
    spanTwo: true,
  },
];

export const WeeklyAudit: React.FC<WeeklyAuditProps> = ({ goal }) => {
  const { updateGoal } = usePortfolio();
  const checks = goal.auditChecks || {};
  const checkedCount = WEEKLY_AUDIT_CHECKLIST.filter((item) => checks[item.id]).length;

  const handleToggle = async (itemId: string) => {
    const next = { ...checks, [itemId]: !checks[itemId] };
    try {
      await updateGoal(goal.id, { auditChecks: next });
    } catch (err) {
      notify.fromError(err, "Failed to update audit checklist");
    }
  };

  const handleReset = async () => {
    try {
      await updateGoal(goal.id, { auditChecks: {} });
      notify.info("Weekly sprint audit cleared");
    } catch (err) {
      notify.fromError(err, "Failed to clear weekly audit");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* SMARTER Framework Matrix */}
      <div className="panel">
        <div style={{ maxWidth: "48rem" }}>
          <span className="pill pill-accent mono" style={{ fontSize: "0.7rem" }}>
            EXECUTION METHODOLOGY
          </span>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 800, marginTop: "0.45rem" }}>
            Why Every Ticket Enforces the SMARTER Standard
          </h2>
          <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "0.3rem" }}>
            {goal.outcome
              ? `Target Outcome: ${goal.outcome}`
              : `Every milestone in ${goal.title} is scoped as a measurable, evidence-backed sprint ticket.`}
          </p>
        </div>

        <div className="smarter-grid">
          {SMARTER_PILLARS.map((pillar) => (
            <div
              key={`${pillar.letter}-${pillar.title}`}
              className={`smarter-card ${pillar.spanTwo ? "span-2" : ""}`}
            >
              <div
                className="smarter-badge"
                style={{ background: pillar.bg, color: pillar.color }}
              >
                {pillar.letter}
              </div>
              <h3 style={{ fontSize: "0.86rem", fontWeight: 800 }}>{pillar.title}</h3>
              <p style={{ fontSize: "0.76rem", color: "var(--text-secondary)", marginTop: "0.3rem" }}>
                {pillar.letter === "E" && goal.emotion ? goal.emotion : pillar.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Weekly Sprint Audit Checklist */}
      <div className="panel">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "0.5rem",
            marginBottom: "1rem",
          }}
        >
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Weekly Sunday &ldquo;Reviewed&rdquo; Audit Protocol</h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              Complete every Sunday evening before pulling next week&apos;s sprint tickets (saved to database)
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span className="pill pill-accent mono">
              {checkedCount}/{WEEKLY_AUDIT_CHECKLIST.length} Checked
            </span>
            <button className="btn" type="button" onClick={handleReset}>
              Clear Checklist
            </button>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {WEEKLY_AUDIT_CHECKLIST.map((item) => {
            const isDone = Boolean(checks[item.id]);
            return (
              <label
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "0.65rem",
                  padding: "0.75rem",
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border-subtle)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => void handleToggle(item.id)}
                  style={{ marginTop: "0.2rem" }}
                />
                <span
                  style={{
                    fontSize: "0.82rem",
                    textDecoration: isDone ? "line-through" : "none",
                    color: isDone ? "var(--text-muted)" : "inherit",
                  }}
                >
                  {item.text}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
