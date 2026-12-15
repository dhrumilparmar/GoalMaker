# US-4: Tracker Shell, Breadcrumb Header, Goal KPIs & Sub-View Navigation

**Workstream:** Goal-Specific Jira Kanban Tracker (`#tracker/<goalId>`)  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user inside a specific goal's tracker  
**I want** a contextual header, goal-level KPI metrics, and sub-navigation tabs  
**So that** I can track time-boxed progress and switch between Board, Roadmap, Telemetry, and Audit views.

## Detailed Specifications & Acceptance Criteria
1. **Tracker Topbar (`renderTrackerShell`)**:
   - **Left**: `← All Goals` button (`navigateToGoals()`), `/`, Goal `prefix` mono pill, truncated `title` (`max-width: 520px`), and subtitle `{timeframe} • Start: {startDate} • {category}`.
   - **Right**: `+ Create Ticket` primary button (`openCreateTicketModal()`) and Light/Dark theme toggle button.
2. **Goal KPI Ribbon (`renderGoalKPIs`)**:
   - **GOAL COMPLETION**: `{pct}% ({done}/{tks.length})` (`DONE` pill).
   - **ACTIVE SPRINT WIP**: `{wip.length} Tickets` (`In Progress` + `In Review`, `IN FLIGHT` pill).
   - **TIME-BOXED SPRINT DAYS**: `{doneDays} / {totalDays} Days` (`{Math.round(doneDays * 3.5)} HRS` pill).
   - **VERIFIED EVIDENCE LOGS**: `{evCount} / {tks.length}` (`PROOFS` pill).
3. **Sub-Navigation Tabs (`switchTrackerTab`)**:
   - 4 tabs: `Kanban Board` (`kanban`), `Timeline Roadmap` (`roadmap`), `Evidence & Telemetry` (`telemetry`), `Weekly SMARTER Audit` (`audit`).
   - `#kanban-filter-bar` is automatically hidden on all tabs except `kanban`.
