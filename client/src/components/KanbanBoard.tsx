import React, { useState } from "react";
import type { Goal, Ticket, TicketStatus } from "../../../shared/types";
import { usePortfolio } from "../context/PortfolioContext";
import { notify } from "../utils/notify";

interface KanbanBoardProps {
  goal: Goal;
  search: string;
  phaseFilter: string;
  priorityFilter: string;
  onSelectTicket: (ticket: Ticket) => void;
}

const COLUMNS: { status: TicketStatus; label: string; dotColor: string }[] = [
  { status: "Backlog", label: "Backlog", dotColor: "var(--status-backlog)" },
  { status: "Ready", label: "Ready for Sprint", dotColor: "var(--status-ready)" },
  { status: "In Progress", label: "In Progress", dotColor: "var(--status-progress)" },
  { status: "In Review", label: "Evidence Review", dotColor: "var(--status-review)" },
  { status: "Done", label: "Done (Verified)", dotColor: "var(--status-done)" },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  goal,
  search,
  phaseFilter,
  priorityFilter,
  onSelectTicket,
}) => {
  const { updateTicket } = usePortfolio();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TicketStatus | null>(null);

  const q = search.toLowerCase().trim();
  const filtered = (goal.tickets || []).filter((t) => {
    if (phaseFilter !== "ALL" && t.phase !== phaseFilter) return false;
    if (priorityFilter !== "ALL" && t.priority !== priorityFilter) return false;
    if (q) {
      const hay = `${t.id} ${t.title} ${t.smarter?.specific || ""} ${t.smarter?.measurable || ""} ${t.phase}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleDrop = async (targetStatus: TicketStatus) => {
    setDragOverCol(null);
    if (!draggedId) return;
    const ticket = goal.tickets.find((t) => t.id === draggedId);
    setDraggedId(null);
    if (!ticket || ticket.status === targetStatus) return;
    try {
      await updateTicket(goal.id, ticket.id, { status: targetStatus });
      notify.success(`Moved ${ticket.id} → ${targetStatus}`);
    } catch (err) {
      notify.fromError(err, "Failed to move ticket");
    }
  };

  return (
    <div className="kanban-board">
      {COLUMNS.map((col) => {
        const colTickets = filtered.filter((t) => t.status === col.status);
        return (
          <div
            key={col.status}
            className={`kanban-col ${dragOverCol === col.status ? "drag-over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.status);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => {
              e.preventDefault();
              void handleDrop(col.status);
            }}
          >
            <div className="kanban-col-header">
              <div className="col-title-wrap">
                <span className="status-dot" style={{ background: col.dotColor }} />
                {col.label}
              </div>
              <span className="pill mono">{colTickets.length}</span>
            </div>

            <div className="ticket-list">
              {colTickets.length === 0 ? (
                <div
                  style={{
                    border: "1px dashed var(--border-strong)",
                    borderRadius: "var(--radius-md)",
                    padding: "1.5rem 0.75rem",
                    textAlign: "center",
                    fontSize: "0.74rem",
                    color: "var(--text-muted)",
                  }}
                >
                  Drop ticket here
                </div>
              ) : (
                colTickets.map((t) => {
                  const subs = t.subtasks || [];
                  const doneSubs = subs.filter((s) => s.done).length;
                  const hasEv = Boolean(t.evidence && (t.evidence.url || t.evidence.metric || t.evidence.notes));
                  const prioColor =
                    t.priority === "Critical"
                      ? "var(--danger)"
                      : t.priority === "High"
                        ? "var(--status-progress)"
                        : "var(--status-ready)";

                  return (
                    <article
                      key={t.id}
                      className={`ticket-card ${draggedId === t.id ? "dragging" : ""}`}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(t.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverCol(null);
                      }}
                      onClick={() => onSelectTicket(t)}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.35rem" }}>
                        <span
                          className="pill"
                          style={{
                            fontSize: "0.65rem",
                            maxWidth: "165px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {t.phase}
                        </span>
                        <span className="pill mono" style={{ fontSize: "0.66rem" }}>
                          {t.days}d
                        </span>
                      </div>

                      <div className="ticket-title">{t.title}</div>

                      <div className="ticket-kpi">
                        <strong className="mono" style={{ color: "var(--accent-primary)" }}>
                          KPI:
                        </strong>{" "}
                        {t.smarter?.measurable || "—"}
                      </div>

                      <div className="ticket-footer">
                        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <span style={{ color: prioColor, fontWeight: 800 }}>▲</span>
                          <span className="mono" style={{ fontWeight: 700, color: "var(--text-secondary)" }}>
                            {t.id}
                          </span>
                          {hasEv && (
                            <span title="Empirical Evidence Logged" style={{ color: "var(--status-done)", fontWeight: 800 }}>
                              ✓ Proof
                            </span>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
                          {subs.length > 0 && (
                            <span className="mono">
                              {doneSubs}/{subs.length}
                            </span>
                          )}
                          <span className="pill mono" style={{ fontSize: "0.65rem", padding: "0.1rem 0.4rem" }}>
                            {t.points}p
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
