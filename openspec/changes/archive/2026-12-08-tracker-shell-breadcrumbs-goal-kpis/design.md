# Design

## Context

The application is a single-file HTML5 app (`smarter_goal_command_center_jira_kanban_portfolio.html`) that shares a persistent top command bar (`#header-left-cluster`, `#header-right-actions`) and KPI ribbon (`#kpi-strip-container`) across both the Master Goals Portfolio (`#view-goals`) and the Goal Tracker (`#view-tracker`). See `proposal.md` for motivation and scope.

## Goals / Non-Goals

**Goals:**
- Render the tracker shell (`renderTrackerShell(goal)`) by swapping `#view-goals` / `#view-tracker` visibility and hydrating the shared header and KPI containers with goal-specific content.
- Keep `renderGoalKPIs(goal)` pure and idempotent so any ticket mutation (create, drag-and-drop, edit, delete) can re-invoke it to refresh metrics immediately.
- Coordinate tab state (`activeTrackerTab`), `#kanban-filter-bar` visibility, and sub-view rendering inside `switchTrackerTab(tabName)`.

**Non-Goals:**
- Implementing the internal rendering of the four sub-views (`Kanban Board`, `Timeline Roadmap`, `Evidence & Telemetry`, `Weekly SMARTER Audit`) or ticket CRUD modals, which belong to US-5 through US-8.
- Persisting `activeTrackerTab` in URL query parameters or `localStorage` (hash routing resets it to `"kanban"` on goal entry).

## Decisions

- **Shared Header & KPI Ribbon Containers**: Rather than duplicating `<header>` and KPI markup inside `#view-tracker`, `renderTrackerShell` and `renderGoalKPIs` overwrite `#header-left-cluster`, `#header-right-actions`, and `#kpi-strip-container`.
  - *Alternative*: Separate header/KPI DOM nodes per view toggled via `.hidden`.
  - *Rationale*: Reusing the sticky topbar and KPI strip guarantees consistent layout, backdrop blur, and responsive grid behavior across views with minimal DOM overhead.
- **XSS-Safe Interpolation**: All user-authored goal fields (`prefix`, `title`, `timeframe`, `startDate`, `category`, and phase names) are passed through `escapeHtml()` before `innerHTML` injection.
- **Phase Filter Deduplication**: `#ticket-filter-phase` merges `goal.phases` with `goal.tickets.map(t => t.phase)` via `Set` so legacy or ad-hoc ticket phases always appear alongside declared goal phases.

## Risks / Trade-offs

- **Stale KPI Ribbon on Ticket Mutations** → Mitigated by calling `renderGoalKPIs(goal)` from every ticket state-changing handler (drag-drop, create, update, delete) in addition to `renderTrackerShell`.
- **Long Goal Titles Overflowing Topbar** → Mitigated by constraining the title span with `max-width: 520px`, `white-space: nowrap`, `overflow: hidden`, and `text-overflow: ellipsis` inside a `min-width: 0` flex child.
