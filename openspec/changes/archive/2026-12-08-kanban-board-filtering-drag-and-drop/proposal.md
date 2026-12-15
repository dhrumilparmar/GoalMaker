# Proposal

## Why

Users executing goal milestones in the `#tracker/<goalId>` view need an interactive, sprint-oriented board to visualize work across workflow stages, filter tickets by keyword, phase, or priority, and move tickets between stages without opening a modal. Establishing the specification for the 5-column Jira Kanban board with filtering and HTML5 drag-and-drop formalizes the core execution workspace for goal tracking.

## What Changes

- Define the 5-column Kanban board (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`) with colored status dots, live filtered ticket counts (`#col-count-<status>`), and an empty-column `"Drop ticket here"` placeholder.
- Define live multi-criteria filtering in `#kanban-filter-bar` via `#ticket-search` (matching `id`, `title`, `smarter.specific`, `smarter.measurable`, and `phase`), `#ticket-filter-phase`, and `#ticket-filter-priority` (`ALL`, `Critical`, `High`, `Medium`).
- Define ticket card anatomy, including `draggable="true"`, click-to-inspect (`openTicketDetail(t.id)`), phase pill (truncated at `165px`), duration pill (`{days}d`), title, 2-line clamped `KPI:` box (`smarter.measurable`), priority triangle (`▲`), ticket `id`, conditional `✓ Proof` evidence indicator, conditional subtask ratio (`{doneSubs}/{subs.length}`), and story points pill (`{points}p`).
- Define HTML5 drag-and-drop status transitions (`onDragStart`, `onDragOver`, `onDragLeave`, `onDrop`) that update `ticket.status`, persist to `localStorage`, refresh goal KPIs and the Kanban board, and display a `Moved {ticket.id} → {newStatus}` toast notification.

## Capabilities

### New Capabilities
- `tracker-kanban-board`: 5-column Kanban board layout, live ticket filtering, ticket card rendering, and HTML5 drag-and-drop status transitions within the goal tracker view.

### Modified Capabilities
<!-- No existing capability requirements are changing. -->

## Impact

- **Source File**: `smarter_goal_command_center_jira_kanban_portfolio.html` (Kanban CSS `.kanban-board`, `.kanban-col`, `.ticket-card`, HTML `#kanban-filter-bar` and `#subview-kanban`, and JS `renderKanbanBoard()`, `onDragStart()`, `onDragEnd()`, `onDragOver()`, `onDragLeave()`, `onDrop()`).
- **Dependencies**: Relies on existing `tracker-shell-and-navigation` (phase dropdown population and filter bar visibility), `tracker-goal-kpi-telemetry` (`renderGoalKPIs`), `portfolio-persistence` (`savePortfolio`), and `global-ui-feedback-and-security` (`showToast`, `escapeHtml`).
