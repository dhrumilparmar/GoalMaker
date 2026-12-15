# Tasks

## 1. Create New Goal Wizard (`#modal-create-goal`)

- [x] 1.1 Verify or implement `#modal-create-goal` form markup in `smarter_goal_command_center_jira_kanban_portfolio.html` with `#cg-title`, `#cg-category` (5 engineering tracks), `#cg-timeframe`, `#cg-start` (default `2026-12-07`), `#cg-prefix` (`maxlength="6"`), `#cg-outcome`, `#cg-emotion`, `#cg-phases`, and `#cg-seed` (`starter3` / `empty`), and confirm clicking `+ Create New Goal` (`openCreateGoalModal`) opens the modal with defaults populated.
- [x] 1.2 Verify or implement `handleCreateGoal(e)` to parse/fallback phases, generate `accentColor` and slug+4-digit timestamp `id`, seed 3 SMARTER starter tickets (when `starter3`) or 0 tickets (when `empty`), prepend to `portfolio.goals`, call `savePortfolio()`, close/reset the form, show a toast, and navigate to `#tracker/<goalId>`; verify both `starter3` and `empty` submissions persist to `localStorage` and open the new Kanban board.

## 2. JSON Export & Dual-Schema Import

- [x] 2.1 Verify or implement `downloadJSON(obj, filename)`, `exportWorkspaceJSON()`, and `exportSingleGoalJSON(goalId)` in `smarter_goal_command_center_jira_kanban_portfolio.html`; verify clicking `Export JSON` downloads `smarter-goal-portfolio-YYYY-MM-DD.json` and clicking a goal card's export button downloads `smarter-goal-{goal.id}.json` with toast feedback.
- [x] 2.2 Verify or implement `importWorkspaceJSON(e)` with `FileReader` to handle full-portfolio (`Array.isArray(data.goals)`) replacement, single-goal (`data.id && Array.isArray(data.tickets)`) upsert/prepend, `"Invalid JSON format"` toast on invalid JSON/schema, and `e.target.value = ""` reset; verify full-portfolio, new single-goal, matching-ID single-goal, and malformed-JSON imports behave as specified.

## 3. Confirmation-Gated Goal Deletion & Portfolio Reset

- [x] 3.1 Verify or implement `#modal-confirm` and `openConfirmDialog(title, message, onYes)` alongside `confirmDeleteGoal(goalId)` and `confirmResetAll()` in `smarter_goal_command_center_jira_kanban_portfolio.html`; verify deleting a goal displays its title and ticket count before removing it and re-rendering KPIs/`#goals-grid`, and resetting restores a deep clone of `DEFAULT_PORTFOLIO` with `"Portfolio restored to defaults"` toast.
