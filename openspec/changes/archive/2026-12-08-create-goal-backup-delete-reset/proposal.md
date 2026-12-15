# Proposal

## Why

Users managing a multi-goal engineering roadmap in the Master Goals Portfolio Dashboard (`#goals`) need to create custom SMARTER goals, export and restore workspace or single-goal JSON backups, delete obsolete goals, and reset the portfolio to its built-in defaults. Without these lifecycle and backup controls, users are restricted to the pre-seeded goals and risk losing progress stored in browser `localStorage`.

## What Changes

- **Create New Goal Wizard (`#modal-create-goal`)**: Add a modal form (`openCreateGoalModal`, `handleCreateGoal`) with validated goal metadata inputs, configurable comma-separated phase names, and a starter milestone seed option (`"starter3"` vs `"empty"`), generating a new goal entry, persisting it, and navigating directly to `#tracker/<goalId>`.
- **JSON Workspace & Single-Goal Export (`exportWorkspaceJSON`, `exportSingleGoalJSON`, `downloadJSON`)**: Enable downloading either the complete `portfolio` object (`smarter-goal-portfolio-YYYY-MM-DD.json`) or an individual goal object (`smarter-goal-{goal.id}.json`).
- **JSON Import & Restore (`importWorkspaceJSON`)**: Support reading `.json` files via `FileReader` for both full-portfolio schemas (`Array.isArray(data.goals)`) and single-goal schemas (`data.id && Array.isArray(data.tickets)`), with validation error toast feedback and file input reset.
- **Goal Deletion & Portfolio Reset (`confirmDeleteGoal`, `confirmResetAll`)**: Gate destructive removal of an individual goal (showing its ticket count) and full reset to `DEFAULT_PORTFOLIO` behind `#modal-confirm`, persisting changes and re-rendering portfolio KPIs and the goal grid.

## Capabilities

### New Capabilities
- `goal-creation-wizard`: Defines the Create New Goal modal form (`#modal-create-goal`), field defaults and validation, starter SMARTER ticket seeding, accent color cycling, slug ID generation, persistence, and post-creation navigation to `#tracker/<goalId>`.
- `portfolio-backup-and-reset`: Defines full-portfolio and single-goal JSON export, dual-schema JSON import with error handling, confirmation-gated goal deletion (`confirmDeleteGoal`), and confirmation-gated reset to `DEFAULT_PORTFOLIO` (`confirmResetAll`).

### Modified Capabilities
<!-- No existing capability requirements are changing. -->

## Impact

- **Primary Source File**: `smarter_goal_command_center_jira_kanban_portfolio.html` (portfolio toolbar export/import controls, header actions for Create New Goal and Reset, goal card footer export/delete actions, `#modal-create-goal`, `#modal-confirm`, and JS handlers `openCreateGoalModal`, `handleCreateGoal`, `exportWorkspaceJSON`, `exportSingleGoalJSON`, `downloadJSON`, `importWorkspaceJSON`, `confirmDeleteGoal`, `confirmResetAll`, `openConfirmDialog`).
- **Related Capabilities**: Relies on `portfolio-persistence` (`savePortfolio`, `DEFAULT_PORTFOLIO`), `global-ui-feedback-and-security` (`#modal-confirm`, `#toast-banner`, modal dismissal), `portfolio-kpi-telemetry` (`renderPortfolioKPIs`), `portfolio-goal-cards` (`renderGoalsDashboard`), and `hash-routing` (`navigateToGoalTracker`).
