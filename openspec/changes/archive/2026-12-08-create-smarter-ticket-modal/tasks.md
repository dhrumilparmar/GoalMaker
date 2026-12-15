# Tasks

## 1. Modal Markup & Form Controls

- [x] 1.1 Verify or implement `#modal-create-ticket` in `smarter_goal_command_center_jira_kanban_portfolio.html` with `#ct-goal-badge`, `#ct-id`, `#ct-phase`, `#ct-priority` (`Critical`/`High`/`Medium`), `#ct-title`, `#ct-days` (`1–21`, default `3`), `#ct-points` (`1–21`, default `5`), `#ct-timeline` (default `"Sprint Current"`), `#ct-specific`, `#ct-measurable`, `#ct-achievable`, `#ct-relevant`, `#ct-emotion`, `#ct-reviewed`, `#ct-fact`, `#ct-subtasks`, and `Cancel` / `Add to Kanban Board` actions; verify all required attributes and input IDs match the spec.

## 2. Modal Initialization (`openCreateTicketModal`)

- [x] 2.1 Verify or implement `openCreateTicketModal()` to guard on `getActiveGoal()`, set `#ct-goal-badge` to `${goal.prefix} • NEW MILESTONE`, pre-fill `#ct-id` with `${goal.prefix}-${(goal.tickets?.length || 0) + 101}`, populate `#ct-phase` with HTML-escaped deduplicated phases from `goal.phases` and `goal.tickets`, and open `#modal-create-ticket`; verify by opening the modal from the tracker `+ Create Ticket` button and inspecting the pre-filled fields and phase dropdown.

## 3. Ticket Submission, Defaults & Persistence (`handleCreateTicket`)

- [x] 3.1 Verify or implement `handleCreateTicket(e)` to construct the `Ready` ticket with uppercased/trimmed `id`, numeric `days`/`points` fallbacks, `"Current Sprint"` timeline fallback, SMARTER defaults (`achievable`, `relevant`, auto-generated `timeBound`), benchmark `fact` fallback, newline-parsed or 2-item default `subtasks`, and empty `evidence: { url: "", metric: "", notes: "" }`; verify by submitting both minimal (defaults) and fully populated forms.
- [x] 3.2 Verify or implement `goal.tickets.unshift(ticket)`, `savePortfolio()`, `closeModal("modal-create-ticket")`, `e.target.reset()`, `renderGoalKPIs(goal)`, `renderKanbanBoard()`, and `showToast(\`Added ${ticket.id} to ${goal.title}\`)`; verify the new ticket appears at the top of the `Ready` column, persists across page reload, updates KPIs, and triggers the toast.
