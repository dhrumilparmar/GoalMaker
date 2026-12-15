# Tasks

## 1. Modal Header, Status Selector & 7-Pillar SMARTER Display

- [x] 1.1 Verify `#modal-ticket-detail` header in `smarter_goal_command_center_jira_kanban_portfolio.html` renders `#td-id`, `#td-phase`, `#td-time` (`{days} Days • {points} pts`), `#td-status-select` with all 5 statuses, delete button, and close (`✕`) button, and that `openTicketDetail(ticketId)` populates all fields accurately.
- [x] 1.2 Verify `handleModalStatusChange()` updates `ticket.status`, calls `savePortfolio()`, `renderGoalKPIs(goal)`, and `renderKanbanBoard()`, and shows toast `{ticket.id} → {ticket.status}`.
- [x] 1.3 Verify `#td-title`, `#td-fact` (with fallback `"Verified against enterprise engineering SLA benchmarks."`), and `#td-smarter-grid` render all 7 `.smarter-card` items (`S`, `M`, `A`, `R`, `T`, `E`, `R`) with HTML-escaped pillar text.

## 2. Execution Subtasks Checklist & Inline Addition

- [x] 2.1 Verify `renderDetailSubtasks(ticket)` updates `#td-subtask-counter` (`{done}/{total}`) and renders interactive checkboxes in `#td-subtasks-list` with `line-through` styling on completed items.
- [x] 2.2 Verify `toggleDetailSubtask(idx)` toggles `done`, calls `savePortfolio()`, refreshes `#td-subtasks-list` and `#td-subtask-counter`, and updates the Kanban board card subtask counter.
- [x] 2.3 Verify `addSubtaskToActiveTicket()` handles both `+ Add` click and `Enter` key on `#td-new-subtask`, ignores blank input, appends `{ text, done: false }`, clears the input, saves to `localStorage`, and refreshes both the modal and Kanban board.

## 3. Empirical Evidence Log & Ticket Deletion

- [x] 3.1 Verify `openTicketDetail(ticketId)` pre-populates `#td-ev-url`, `#td-ev-metric`, and `#td-ev-notes`, and `saveActiveTicketEvidence()` trims and persists `ticket.evidence`, refreshes Goal KPIs (`VERIFIED EVIDENCE LOGS`) and Kanban board (`✓ Proof` badge), and shows toast `Evidence saved for {ticket.id}`.
- [x] 3.2 Verify `deleteActiveTicket()` opens `#modal-confirm` via `openConfirmDialog(...)`, and confirming removes the ticket from `goal.tickets`, calls `savePortfolio()`, closes `#modal-ticket-detail`, refreshes Goal KPIs and Kanban board, and shows toast `Deleted ticket {activeTicketId}`.
