# US-2: Portfolio KPI Ribbon, Search, Filtering, Sorting & Goal Cards

**Workstream:** Master Goals Portfolio Dashboard (`#goals`)  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user viewing the Master Goals Portfolio (`#goals`)  
**I want** to see aggregate telemetry, filter/sort my goals, and inspect each goal's progress at a glance  
**So that** I can prioritize active tracks and launch any goal's dedicated Kanban board.

## Detailed Specifications & Acceptance Criteria
1. **Dynamic Topbar (`renderGoalsShell`)**:
   - **Left**: Gradient `.brand-logo` (stacked layers SVG), `SMARTER OS` pill, heading `Goal Command Center & Jira Kanban Portfolio`, and helper subtitle.
   - **Right**: `+ Create New Goal` primary button, Light/Dark theme toggle icon button, and Reset Portfolio icon button.
2. **Portfolio KPI Telemetry Strip (`renderPortfolioKPIs`)**:
   - Displays 4 `.kpi-chip` cards calculated across all goals and tickets:
     - **PORTFOLIO GOALS**: `{totalGoals} Tracked` (`ACTIVE` pill).
     - **OVERALL MILESTONE COMPLETION**: `{pct}% ({done}/{total})` (`VERIFIED` pill).
     - **ACTIVE IN-PROGRESS WIP**: `{wipCount} Tickets` counting tickets with status `"In Progress"` or `"In Review"` (`SPRINT` pill).
     - **EMPIRICAL EVIDENCE LOGGED**: `{evidenceCount} Artifacts` counting tickets with a non-empty `evidence.url`, `evidence.metric`, or `evidence.notes` (`PROOFS` pill).
3. **Toolbar Controls**:
   - **Search (`#goal-search`)**: Live `oninput` case-insensitive substring match across `title`, `category`, `outcome`, `timeframe`, and `prefix`.
   - **Status Filter (`#goal-filter-status`)**: `ALL` (*All Goal Statuses*), `Active` (*Active Sprints*), `Planning` (*Planning / Queued*), `Completed` (*Completed (100%)*). Note: A goal's `_computedStatus` automatically becomes `"Completed"` when `pct === 100 && tickets.length > 0`; otherwise it uses `goal.status || "Active"`.
   - **Sort (`#goal-sort`)**: `default` (*Priority Order* / array order), `progress-desc` (*Highest Completion %*), `progress-asc` (*Lowest Completion %*), `tickets-desc` (*Most Milestones*).
4. **Goal Cards Grid (`#goals-grid`)**:
   - **Empty State**: When 0 goals match filters, renders a centered panel `"No Matching Goals Found"` with a `+ Create New Goal` button.
   - **Card Anatomy** (entire card is clickable to open `#tracker/<goalId>`):
     - 4px top `.goal-card-accent` bar using `goal.accentColor` (fallback `#6366f1`).
     - Top pills: `category`, `timeframe`, and `_computedStatus` (`pill-success` for Completed, `pill-accent` for Active, `pill-warn` for Planning).
     - Goal `title`, 2-line clamped `outcome`, and italicized `emotion` quote box with left accent border.
     - **Segmented Pipeline Distribution Bar**: Proportional colored segments for `Done` (green), `In Review` (purple), `In Progress` (amber), `Ready` (blue), and `Backlog` (gray), with a hover `title` showing exact counts and header `{pct}% ({cDone}/{tks.length})`.
     - **Next Up Box**: Displays the first ticket in `"In Progress"`, else `"Ready"`, else any non-`"Done"` ticket (showing `Next Up ({status})` + `{id}: {title}`), or `"All Milestones Completed"` / `"100% of SMARTER milestones verified!"`. Also shows `{evCount} Evidence Logs`.
     - **Action Footer** (`onclick="event.stopPropagation()"`):
       - Export Single Goal JSON icon button (`exportSingleGoalJSON(id)`).
       - Delete Goal icon button (`confirmDeleteGoal(id)`).
       - `Open Jira Kanban →` primary button.
