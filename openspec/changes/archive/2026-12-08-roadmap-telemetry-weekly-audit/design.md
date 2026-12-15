# Design

## Context

`smarter_goal_command_center_jira_kanban_portfolio.html` is a self-contained single-file HTML/CSS/JS application backed by `localStorage` (`portfolio = { goals: [] }`). The tracker shell (`tracker-shell-and-navigation`) already provides the four-tab switcher (`kanban`, `roadmap`, `telemetry`, `audit`) and hides the Kanban filter bar when non-Kanban tabs are active. See [proposal.md](proposal.md) for motivation and scope.

## Goals / Non-Goals

**Goals:**
- Render the three non-Kanban tracker sub-views (`#subview-roadmap`, `#subview-telemetry`, `#subview-audit`) inside `.panel` containers (`#tracker-roadmap-container`, `#tracker-telemetry-container`, `#tracker-audit-container`).
- Reuse existing CSS primitives (`.panel`, `.pill`, `.pill-accent`, `.pill-success`, `.ticket-card`, `.segmented-bar`, `.seg-done`, `.btn`) and add `.phase-block` / `.phase-tickets-grid` for the vertical timeline layout.
- Persist weekly audit checklist state per goal (`goal.auditChecks`) via `savePortfolio()`.
- Sanitize all dynamic user/goal/ticket text rendered into `innerHTML` with `escapeHtml()`.

**Non-Goals:**
- Modifying the Kanban board, tab-switching shell, or ticket detail inspector modal (`#modal-ticket-detail`).
- Adding custom/editable audit checklist items beyond the 6 predefined `WEEKLY_AUDIT_CHECKLIST` items (`w-1` through `w-6`).
- Exporting or filtering Evidence Vault artifacts by phase or keyword.

## Decisions

1. **Phase Discovery via Deduplicated Union**:
   Both `renderTrackerRoadmap(goal)` and `renderTrackerTelemetry(goal)` compute `phases = [...new Set([...(goal.phases || []), ...(goal.tickets || []).map(t => t.phase)])]`.
   - *Rationale*: Ensures phases created on the goal with zero tickets still appear on the roadmap and telemetry grid, while any ad-hoc phase string on a ticket is also surfaced.
   - *Alternative considered*: Reading only `goal.phases` (would hide tickets whose `phase` was edited or imported outside `goal.phases`).

2. **Re-using `.ticket-card` & `openTicketDetail(id)`**:
   Roadmap and Evidence Vault cards reuse `.ticket-card` styling and `onclick="openTicketDetail('${t.id}')"` rather than introducing separate read-only card components or inline editing.
   - *Rationale*: Keeps interaction consistent across Kanban, Roadmap, and Evidence Vault, and avoids duplicating evidence/SMARTER editing logic.

3. **Per-Goal `auditChecks` Map with Fixed `WEEKLY_AUDIT_CHECKLIST`**:
   `WEEKLY_AUDIT_CHECKLIST` is defined as a constant array of 6 `{ id, text }` objects (`w-1`..`w-6`), while `goal.auditChecks` stores `{ [itemId]: boolean }` on each goal object.
   - *Rationale*: Separating static protocol definitions from per-goal boolean state keeps `localStorage` payloads minimal and automatically scopes audit progress to each goal without extra migration logic when `goal.auditChecks` is undefined.

## Risks / Trade-offs

- **XSS via `innerHTML` template rendering** → All goal, phase, ticket, and evidence strings (`timeframe`, `title`, `outcome`, `phase`, `id`, `timeline`, `smarter.measurable`, `evidence.metric`, `evidence.url`, `evidence.notes`) must pass through `escapeHtml()`.
- **Non-numeric or missing `t.days`** → `renderTrackerRoadmap` coerces `(Number(t.days) || 0)` when summing sprint days per phase so missing values do not produce `NaN`.
- **Empty phase division by zero** → `renderTrackerTelemetry` guards `pTks.length ? Math.round((pDone / pTks.length) * 100) : 0`.
