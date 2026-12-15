# US-8: Timeline Roadmap, Evidence & Telemetry Vault, and Weekly SMARTER Audit

**Workstream:** Tracker Sub-Views — Roadmap, Telemetry & Weekly Audit  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user reviewing execution across phases and weeks  
**I want** dedicated Roadmap, Telemetry/Evidence, and Weekly Audit views for the active goal  
**So that** I can track phase-level completion, review all logged proofs, and enforce a weekly review ritual.

## Detailed Specifications & Acceptance Criteria
1. **Timeline Roadmap (`#subview-roadmap`, `renderTrackerRoadmap`)**:
   - Displays goal `timeframe` pill, `{title} — Master Execution Roadmap`, and `outcome`.
   - Renders each phase as a `.phase-block` timeline node (vertical accent border + circular dot) showing `{days} Sprint Days` and `{done}/{pTickets.length} Done` pills.
   - Inside each phase, renders a grid of clickable ticket cards showing `{id} • {timeline}`, status pill, `title`, `Measurable:` text, and `Time-bound: {days} Days • Inspect SMARTER →`. Clicking any card opens `#modal-ticket-detail`.
2. **Evidence & Telemetry (`#subview-telemetry`, `renderTrackerTelemetry`)**:
   - **Epic Telemetry**: Grid of per-phase cards showing `{pDone}/{pTks.length} ({pct}%)` and a green progress bar.
   - **Evidence Vault**: Lists all tickets with logged evidence (`url`, `metric`, or `notes`). Shows an empty-state dashed box if 0 artifacts exist; otherwise renders clickable cards showing `id`, `title`, `status`, `Measured KPI`, `url`, and `notes` (clicking opens `#modal-ticket-detail`).
3. **Weekly SMARTER Audit (`#subview-audit`, `renderTrackerAudit`)**:
   - Header: `Weekly SMARTER Sprint Audit Protocol` with `{checkedCount}/6 Verified` badge and `Reset Checklist` button (`resetGoalAudit`).
   - Renders the 6 predefined `WEEKLY_AUDIT_CHECKLIST` items (`w-1` through `w-6`) as interactive checkboxes with `line-through` styling when checked.
   - State is persisted per-goal in `goal.auditChecks` in `localStorage`.
