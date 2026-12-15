# Proposal

## Why

Users executing a goal across multiple phases and weeks need dedicated views beyond the Kanban board to inspect phase-level timelines, review logged empirical proof in one place, and enforce a recurring weekly review ritual. Providing these three tracker sub-views completes the goal execution lifecycle within `smarter_goal_command_center_jira_kanban_portfolio.html`.

## What Changes

- Add the **Timeline Roadmap** tracker sub-view (`#subview-roadmap`, `renderTrackerRoadmap`) rendering the goal's timeframe, master roadmap header, outcome, and phase-by-phase `.phase-block` timeline nodes with sprint-day totals, completion counts, and clickable ticket cards.
- Add the **Evidence & Telemetry** tracker sub-view (`#subview-telemetry`, `renderTrackerTelemetry`) rendering an Epic Telemetry grid of per-phase completion progress bars and an Evidence Vault listing all tickets with logged `url`, `metric`, or `notes` (or a dashed empty-state prompt when none exist).
- Add the **Weekly SMARTER Audit** tracker sub-view (`#subview-audit`, `renderTrackerAudit`) rendering the 6-item `WEEKLY_AUDIT_CHECKLIST` (`w-1` through `w-6`), a verified count badge, per-goal persisted checkbox state (`goal.auditChecks`), and a `Reset Checklist` action (`resetGoalAudit`).

## Capabilities

### New Capabilities
- `tracker-timeline-roadmap`: Phase-by-phase master execution roadmap sub-view for the active goal, including phase completion/sprint-day summaries and clickable SMARTER ticket cards.
- `tracker-evidence-telemetry`: Per-phase epic completion telemetry grid and centralized Evidence Vault listing tickets with logged empirical artifacts.
- `tracker-weekly-audit`: Interactive 6-item Weekly SMARTER Sprint Audit checklist persisted per goal in `localStorage` with verification counter and reset capability.

### Modified Capabilities
<!-- None: tracker-shell-and-navigation already specifies the four-tab sub-view switching behavior. -->

## Impact

- Affected file: `smarter_goal_command_center_jira_kanban_portfolio.html` (HTML containers `#subview-roadmap`, `#subview-telemetry`, `#subview-audit`; CSS `.phase-block`, `.phase-tickets-grid`, `.segmented-bar`, `.seg-done`; JS `WEEKLY_AUDIT_CHECKLIST`, `renderTrackerRoadmap`, `renderTrackerTelemetry`, `renderTrackerAudit`, `toggleGoalAuditItem`, `resetGoalAudit`).
- Persistence: Uses existing `portfolio` `localStorage` persistence via `savePortfolio()` and per-goal `goal.auditChecks` map.
- Integration: Relies on `openTicketDetail(ticketId)` (`#modal-ticket-detail`), `escapeHtml()`, `getActiveGoal()`, and `showToast()`.
