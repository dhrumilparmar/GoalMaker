# Proposal

## Why

Users planning new work inside an active goal tracker need a structured way to add time-boxed, measurable micro-milestones without leaving the tracker view. The Create SMARTER Micro-Milestone modal (`#modal-create-ticket`) enforces the seven SMARTER criteria, auto-suggests sequential ticket IDs and goal phases, seeds actionable subtasks, and immediately updates the goal's Kanban board and KPI telemetry.

## What Changes

- Define the **Create SMARTER Micro-Milestone Modal** (`#modal-create-ticket`) initialization behavior (`openCreateTicketModal`), including goal badge formatting, sequential ticket ID auto-suggestion, and deduplicated phase `<select>` population.
- Define form fields, validation constraints, and default/fallback values for core metadata (`Ticket ID`, `Phase / Epic`, `Priority`, `Milestone Summary Title`, `Duration (Days)`, `Story Points`, `Timeline Label`), all seven **SMARTER** pillars (`Specific`, `Measurable`, `Achievable`, `Relevant`, `Time-bound`, `Emotion`, `Reviewed`), `Industry Benchmark Fact / Rationale`, and `Subtasks`.
- Define ticket submission behavior (`handleCreateTicket`), including creating the `Ready` ticket with empty evidence, prepending it to `goal.tickets`, persisting to `localStorage`, closing and resetting the modal, refreshing goal KPIs and the Kanban board, and displaying a confirmation toast.

## Capabilities

### New Capabilities
- `smarter-ticket-creation`: Defines the Create SMARTER Micro-Milestone modal (`#modal-create-ticket`), its initialization from the active goal, form field validation and SMARTER/subtask defaults, and ticket creation submission lifecycle.

### Modified Capabilities
<!-- None: existing capabilities already cover opening the modal from the tracker header (`tracker-shell-and-navigation`), modal dismissal and toast/XSS infrastructure (`global-ui-feedback-and-security`), and Kanban/KPI rendering (`tracker-kanban-board`, `tracker-goal-kpi-telemetry`). -->

## Impact

- **UI / DOM (`smarter_goal_command_center_jira_kanban_portfolio.html`)**: `#modal-create-ticket` markup and form controls (`#ct-goal-badge`, `#ct-id`, `#ct-phase`, `#ct-priority`, `#ct-title`, `#ct-days`, `#ct-points`, `#ct-timeline`, `#ct-specific`, `#ct-measurable`, `#ct-achievable`, `#ct-relevant`, `#ct-emotion`, `#ct-reviewed`, `#ct-fact`, `#ct-subtasks`).
- **JavaScript Functions**: `openCreateTicketModal()` and `handleCreateTicket(e)`, integrating with `getActiveGoal()`, `escapeHtml()`, `savePortfolio()`, `closeModal()`, `renderGoalKPIs()`, `renderKanbanBoard()`, and `showToast()`.
- **Data Model**: Appends (prepends via `unshift`) new ticket objects to `goal.tickets` in the persisted portfolio state.
