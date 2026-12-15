# Proposal

## Why

The Master Goals Portfolio (`#goals`) needs a dedicated, formally specified dashboard layer so users can monitor aggregate portfolio telemetry at a glance, search/filter/sort across multiple goals, and inspect each goal's milestone pipeline before launching its Jira Kanban tracker. Formalizing US-2 into OpenSpec establishes clear behavioral contracts for the portfolio topbar, KPI strip, filtering/sorting controls, and goal card anatomy in `smarter_goal_command_center_jira_kanban_portfolio.html`.

## What Changes

- Specify the Master Goals Portfolio dynamic topbar (`renderGoalsShell`) with the `SMARTER OS` brand cluster on the left and primary portfolio actions (`+ Create New Goal`, Light/Dark theme toggle, and Reset Portfolio) on the right.
- Specify the 4-card Portfolio KPI Telemetry Strip (`renderPortfolioKPIs`) computing total tracked goals, overall milestone completion percentage and counts, active in-progress/review WIP tickets, and logged empirical evidence artifacts across all goals.
- Specify live portfolio toolbar controls for case-insensitive search (`#goal-search`), derived-status filtering (`#goal-filter-status` using `_computedStatus`), and sorting (`#goal-sort`).
- Specify the `#goals-grid` rendering (`renderGoalsDashboard`), including the `"No Matching Goals Found"` empty state, goal card anatomy (4px accent bar, category/timeframe/status pills, title, outcome, emotion quote, segmented pipeline distribution bar, next-up milestone box with evidence count, and non-bubbling action footer).

## Capabilities

### New Capabilities
- `portfolio-kpi-telemetry`: Portfolio dashboard topbar shell (`renderGoalsShell`) and aggregate 4-chip KPI telemetry strip (`renderPortfolioKPIs`) calculated across all goals and tickets.
- `portfolio-goal-cards`: Portfolio toolbar search, status filtering, and sorting controls, `_computedStatus` derivation, empty-state handling, and goal card grid rendering (`#goals-grid`).

### Modified Capabilities
<!-- None: existing app-shell-and-theme, hash-routing, portfolio-persistence, and global-ui-feedback-and-security requirements remain unchanged. -->

## Impact

- **Affected File**: `smarter_goal_command_center_jira_kanban_portfolio.html` (`#view-goals` markup and `renderGoalsShell`, `renderPortfolioKPIs`, `renderGoalsDashboard` JavaScript functions).
- **Dependencies**: Relies on `portfolio` state (`portfolio-persistence`), `navigateToGoalTracker` (`hash-routing`), `escapeHtml` (`global-ui-feedback-and-security`), and `toggleTheme` (`app-shell-and-theme`); triggers `openCreateGoalModal`, `confirmResetAll`, `exportSingleGoalJSON`, and `confirmDeleteGoal`.
