# Tasks

## 1. Timeline Roadmap Sub-View (`#subview-roadmap`)

- [x] 1.1 Verify `.phase-block`, `.phase-block::before`, and `.phase-tickets-grid` styles and `#subview-roadmap` / `#tracker-roadmap-container` markup in `smarter_goal_command_center_jira_kanban_portfolio.html` so phase timeline nodes and ticket grids render with vertical accent borders and circular dots.
- [x] 1.2 Implement `renderTrackerRoadmap(goal)` in `smarter_goal_command_center_jira_kanban_portfolio.html` to render the goal `timeframe` pill, `{title} — Master Execution Roadmap`, `outcome`, deduplicated phase blocks with `{days} Sprint Days` and `{done}/{pTickets.length} Done` pills, and clickable `.ticket-card` items invoking `openTicketDetail(t.id)`; verify by switching to the `Timeline Roadmap` tab and clicking a ticket card to open `#modal-ticket-detail`.

## 2. Evidence & Telemetry Sub-View (`#subview-telemetry`)

- [x] 2.1 Implement the Epic Telemetry grid in `renderTrackerTelemetry(goal)` inside `#subview-telemetry` (`#tracker-telemetry-container`), computing `{pDone}/{pTks.length} ({pct}%)` and `.segmented-bar` / `.seg-done` width for every deduplicated phase (including `0/0 (0%)` for empty phases); verify percentages match Done ticket counts per phase.
- [x] 2.2 Implement the Evidence Vault section in `renderTrackerTelemetry(goal)` to filter tickets with `evidence.url`, `evidence.metric`, or `evidence.notes`, render the dashed empty-state box when 0 artifacts exist, and render clickable `.ticket-card` entries showing `id`, `title`, `status`, `Measured KPI`, `url`, and `notes`; verify both the empty-state and populated card click-through to `#modal-ticket-detail`.

## 3. Weekly SMARTER Audit Sub-View (`#subview-audit`)

- [x] 3.1 Define `WEEKLY_AUDIT_CHECKLIST` (`w-1` through `w-6`) and implement `renderTrackerAudit(goal)` in `#subview-audit` (`#tracker-audit-container`) displaying `Weekly SMARTER Sprint Audit Protocol`, `{checkedCount}/6 Verified`, `Reset Checklist`, and 6 interactive checkbox labels with `line-through` styling when checked; verify all 6 items render and reflect `goal.auditChecks`.
- [x] 3.2 Implement `toggleGoalAuditItem(itemId)` and `resetGoalAudit()` to update `goal.auditChecks`, persist via `savePortfolio()`, re-render `renderTrackerAudit(goal)`, and show `Weekly sprint audit cleared` toast on reset; verify state persists across page reloads and remains isolated per goal.

## 4. End-to-End Integration Verification

- [x] 4.1 Verify tab switching via `switchTrackerTab` (`roadmap`, `telemetry`, `audit`) renders each sub-view for the active goal, hides `#kanban-filter-bar` on non-Kanban tabs, escapes all dynamic fields with `escapeHtml()`, and passes `openspec validate roadmap-telemetry-weekly-audit --strict`.
