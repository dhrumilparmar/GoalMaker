# Tasks

## 1. Kanban Board Layout & Filter Bar Markup

- [x] 1.1 Verify or implement the 5 workflow columns (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`) in `#subview-kanban` within `smarter_goal_command_center_jira_kanban_portfolio.html`, each with a colored status dot, `#col-count-<status>`, `#col-list-<status>`, and `ondragover`/`ondragleave`/`ondrop` handlers; verify all 5 columns render in order in `#tracker/<goalId>`.
- [x] 1.2 Verify or implement `#kanban-filter-bar` with `#ticket-search` (`oninput="renderKanbanBoard()"`), `#ticket-filter-phase` (`onchange="renderKanbanBoard()"`), and `#ticket-filter-priority` (`ALL`, `Critical`, `High`, `Medium`, `onchange="renderKanbanBoard()"`); verify filter controls trigger live re-rendering.

## 2. Kanban Rendering, Filtering & Ticket Card Anatomy

- [x] 2.1 Verify or implement `renderKanbanBoard()` in `smarter_goal_command_center_jira_kanban_portfolio.html` to filter `goal.tickets` by status, `#ticket-filter-phase`, `#ticket-filter-priority`, and case-insensitive `#ticket-search` across `id`, `title`, `smarter.specific`, `smarter.measurable`, and `phase`, updating `#col-count-<status>` and rendering the dashed `"Drop ticket here"` placeholder when filtered count is `0`; verify filtering updates card visibility and counts immediately.
- [x] 2.2 Verify or implement ticket card markup in `renderKanbanBoard()` with `draggable="true"`, `onclick="openTicketDetail('${t.id}')"`, top row (truncated `165px` phase pill and `{days}d` pill), body (`title` and 2-line clamped `KPI:` box with `smarter.measurable`), and footer (color-coded `▲` priority triangle, `t.id`, conditional `✓ Proof`, conditional `{doneSubs}/{subs.length}`, and `{points}p` pill), using `escapeHtml()`; verify cards display all conditional and required elements accurately.

## 3. HTML5 Drag-and-Drop Transitions & Persistence

- [x] 3.1 Verify or implement `onDragStart(e, ticketId)`, `onDragEnd(e)`, `onDragOver(e)`, and `onDragLeave(e)` in `smarter_goal_command_center_jira_kanban_portfolio.html` to manage `draggedTicketId`, `.dragging`, `effectAllowed = "move"`, and `.drag-over` column highlighting; verify dragging and hover states toggle cleanly without lingering highlights.
- [x] 3.2 Verify or implement `onDrop(e, newStatus)` to update `ticket.status` when dropped on a different column, call `savePortfolio()`, `renderGoalKPIs(goal)`, `renderKanbanBoard()`, and `showToast(\`Moved \${ticket.id} → \${newStatus}\`)`, and reset `draggedTicketId = null`; verify dropping a ticket onto a new column persists across page reload and updates KPIs and counts, while dropping on the same column is a no-op.
