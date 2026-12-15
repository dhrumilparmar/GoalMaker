# Design

## Context

The GoalMaker application is a single-file vanilla HTML/CSS/JS application (`smarter_goal_command_center_jira_kanban_portfolio.html`). Within the goal tracker view (`#tracker/<goalId>`), `tracker-shell-and-navigation` already owns the `#kanban-filter-bar` visibility and `#ticket-filter-phase` population, while `tracker-goal-kpi-telemetry` owns `renderGoalKPIs(goal)`. See `proposal.md` for motivation and `specs/tracker-kanban-board/spec.md` for behavioral requirements.

## Goals / Non-Goals

**Goals:**
- Provide a responsive 5-column Kanban layout (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`) with live filtered counts and empty-state drop placeholders.
- Support instant client-side filtering across search text, phase, and priority without mutating ticket data.
- Implement native HTML5 drag-and-drop status transitions that stay synchronized with `localStorage` persistence and goal KPI telemetry.

**Non-Goals:**
- Reordering tickets within the same column (intra-column sort order is not persisted).
- Touch-only polyfills or third-party drag-and-drop libraries.
- Ticket creation or detail modal editing (covered by separate user stories).

## Decisions

1. **Module-level `draggedTicketId` state over `dataTransfer.getData`:**
   - *Rationale:* Storing `draggedTicketId` in a module-scoped variable alongside `e.dataTransfer.effectAllowed = "move"` avoids browser-specific `dataTransfer` restrictions during `dragover` and keeps `onDrop` deterministic within the single-page view.
   - *Alternative considered:* Reading `e.dataTransfer.getData("text/plain")` on drop; rejected because `draggedTicketId` is simpler and already cleared on drop.

2. **Re-render all five columns on filter input and drop:**
   - *Rationale:* `renderKanbanBoard()` filters `goal.tickets` in memory and updates `#col-count-<status>` and `#col-list-<status>` for all 5 statuses in one pass, ensuring counts and empty-column placeholders stay consistent without partial DOM patching bugs.
   - *Alternative considered:* Incremental DOM node moving on drop; rejected because re-rendering keeps filter predicates and KPI telemetry (`renderGoalKPIs(goal)`) cleanly synchronized.

3. **XSS-safe card rendering via `escapeHtml()`:**
   - *Rationale:* User-authored `phase`, `title`, `smarter.measurable`, and `id` values are passed through `escapeHtml()` before template interpolation into `innerHTML`.

## Risks / Trade-offs

- **Nested element `dragleave` flicker:** Moving a dragged card over child elements inside `.kanban-col` can fire `dragleave` on the column, briefly removing `.drag-over` until `dragover` re-applies it. → Acceptable for vanilla HTML5 DnD; `onDragEnd` and `onDrop` always clean up `.drag-over` across all `.kanban-col` elements.
- **Full column re-render on keystroke:** Re-rendering all cards on every `oninput` event in `#ticket-search` could be noticeable only if a single goal has hundreds of tickets. → Acceptable for sprint-sized goal boards (typically < 50 tickets per goal).
