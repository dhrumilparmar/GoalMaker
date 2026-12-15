# Tasks

## 1. Portfolio Topbar & KPI Telemetry Strip

- [x] 1.1 Implement/verify `renderGoalsShell()` in `smarter_goal_command_center_jira_kanban_portfolio.html` so `#header-left-cluster` renders the `.brand-logo`, `SMARTER OS` pill, title, and subtitle, and `#header-right-actions` renders `+ Create New Goal`, theme toggle, and Reset Portfolio buttons; verify by opening `#goals` in a browser and inspecting topbar elements and click handlers.
- [x] 1.2 Implement/verify `renderPortfolioKPIs()` to render the four `.kpi-chip` cards (`PORTFOLIO GOALS`, `OVERALL MILESTONE COMPLETION`, `ACTIVE IN-PROGRESS WIP`, and `EMPIRICAL EVIDENCE LOGGED`) across all `portfolio.goals` and tickets; verify counts and percentages against the seeded 3-goal portfolio (`3 Tracked`, `11% (2/18)`, `1 Tickets` or current WIP count, `2 Artifacts`) and when tickets have zero items (`0% (0/0)`).

## 2. Portfolio Toolbar Search, Status Filtering & Sorting

- [x] 2.1 Implement/verify `_computedStatus` derivation (`pct === 100 && tks.length > 0 ? "Completed" : (g.status || "Active")`) and `#goal-filter-status` (`ALL`, `Active`, `Planning`, `Completed`) in `renderGoalsDashboard()`; verify that a 100%-complete goal filters under `Completed` while a 0-ticket goal defaults to `Active`.
- [x] 2.2 Implement/verify live `oninput` case-insensitive search in `#goal-search` across `title`, `category`, `outcome`, `timeframe`, and `prefix`, plus `#goal-sort` modes (`default`, `progress-desc`, `progress-asc`, `tickets-desc`); verify each search term and sort mode updates `#goals-grid` order immediately.

## 3. Goal Cards Grid & Empty State

- [x] 3.1 Implement/verify the `#goals-grid` empty state rendering `"No Matching Goals Found"` with a `+ Create New Goal` button when filters match zero goals; verify by entering an unmatched query in `#goal-search`.
- [x] 3.2 Implement/verify goal card anatomy in `renderGoalsDashboard()` (`4px` `.goal-card-accent` with `#6366f1` fallback, `category`/`timeframe`/`_computedStatus` pills, `escapeHtml`-sanitized `title`/`outcome`/`emotion`, proportional segmented pipeline bar with `Done`/`Review`/`In Progress`/`Ready`/`Backlog` tooltip, `Next Up` + `{evCount} Evidence Logs` box, and `"All Milestones Completed"` fallback); verify visually and via DOM inspection in both dark and light themes.
- [x] 3.3 Implement/verify card click navigation (`navigateToGoalTracker(g.id)`) and non-bubbling `.goal-card-footer` (`onclick="event.stopPropagation()"`) for `exportSingleGoalJSON`, `confirmDeleteGoal`, and `Open Jira Kanban →`; verify clicking Export or Delete does not navigate to `#tracker/<goalId>`, while clicking the card body or `Open Jira Kanban →` opens `#tracker/<goalId>`.
