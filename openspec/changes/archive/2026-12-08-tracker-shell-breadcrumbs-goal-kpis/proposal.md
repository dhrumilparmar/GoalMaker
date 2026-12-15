# Proposal

## Why

When a user drills down from the Master Goals Portfolio into a specific goal (`#tracker/<goalId>`), they need immediate context about which goal they are viewing, a fast path back to the portfolio, goal-scoped progress metrics, and a way to switch between execution and review sub-views. This change specifies the Goal Tracker shell, breadcrumb header, goal-level KPI ribbon, and sub-view tab navigation defined in US-4.

## What Changes

- **Tracker Topbar & Breadcrumb Header (`renderTrackerShell`)**: Replaces the portfolio header with a contextual breadcrumb bar (`← All Goals` button via `navigateToGoals()`, `/` separator, mono `prefix` pill, truncated `title` at `max-width: 520px`, and `{timeframe} • Start: {startDate} • {category}` subtitle) on the left, paired with `+ Create Ticket` (`openCreateTicketModal()`) and Light/Dark theme toggle (`toggleTheme()`) actions on the right, plus populating `#ticket-filter-phase` with the active goal's phases and ticket phases.
- **Goal KPI Telemetry Ribbon (`renderGoalKPIs`)**: Renders four goal-scoped KPI chips inside `#kpi-strip-container`: `GOAL COMPLETION`, `ACTIVE SPRINT WIP`, `TIME-BOXED SPRINT DAYS`, and `VERIFIED EVIDENCE LOGS`.
- **Sub-View Navigation (`switchTrackerTab`)**: Manages the 4 tracker tabs (`kanban`, `roadmap`, `telemetry`, `audit`), synchronizes active tab styling and sub-view visibility, toggles `#kanban-filter-bar` visibility so it is shown only on `kanban`, and delegates rendering to the active sub-view.

## Capabilities

### New Capabilities
- `tracker-shell-and-navigation`: Contextual tracker header with breadcrumb navigation, header actions, phase filter population, and 4-tab sub-view switching with filter bar visibility control.
- `tracker-goal-kpi-telemetry`: Goal-specific four-card KPI ribbon summarizing completion percentage, active WIP, time-boxed sprint days/hours, and verified evidence logs.

### Modified Capabilities
<!-- None: existing hash-routing and app-shell-and-theme requirements remain unchanged. -->

## Impact

- **Affected File**: `smarter_goal_command_center_jira_kanban_portfolio.html` (`#view-tracker`, `#header-left-cluster`, `#header-right-actions`, `#kpi-strip-container`, `#kanban-filter-bar`, `renderTrackerShell`, `renderGoalKPIs`, `switchTrackerTab`).
- **Dependencies**: Relies on `hash-routing` (`#tracker/<goalId>`, `navigateToGoals()`), `app-shell-and-theme` (`toggleTheme()`), and `global-ui-feedback-and-security` (`escapeHtml()`).
