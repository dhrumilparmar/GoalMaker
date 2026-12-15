# Proposal

## Why

Users inspecting or verifying a SMARTER micro-milestone in the Goal-Specific Jira Kanban Tracker need a dedicated detail inspector to review the full 7-pillar specification, check off or append execution subtasks, record empirical proof before marking work `Done`, change workflow status inline, or delete obsolete tickets. Defining this behavior in OpenSpec ensures US-7 is formally specified and verifiable against the existing implementation in `smarter_goal_command_center_jira_kanban_portfolio.html`.

## What Changes

- Specify the Ticket Detail Inspector modal (`#modal-ticket-detail`) header metadata pills (`#td-id`, `#td-phase`, `#td-time`), inline status selector (`#td-status-select` via `handleModalStatusChange`), delete button (`deleteActiveTicket`), and close action.
- Specify the title (`#td-title`), highlighted `Production Fact & Industry Benchmark` callout (`#td-fact` with fallback), and 7-pillar SMARTER specification grid (`#td-smarter-grid`).
- Specify the Execution Subtasks checklist (`#td-subtask-counter`, `#td-subtasks-list`, `toggleDetailSubtask`) and inline subtask addition (`#td-new-subtask` with Enter-key and `+ Add` support via `addSubtaskToActiveTicket`).
- Specify the Empirical Evidence & Proof Log ("Gate for Done") inputs (`#td-ev-url`, `#td-ev-metric`, `#td-ev-notes`) and persistence/refresh flow (`saveActiveTicketEvidence`).
- Specify ticket deletion confirmation via `#modal-confirm` (`openConfirmDialog`), portfolio persistence, modal dismissal, KPI/board refresh, and toast notification.

## Capabilities

### New Capabilities
- `ticket-detail-inspector`: Interactive ticket detail modal (`#modal-ticket-detail`) for viewing 7-pillar SMARTER specifications and industry benchmarks, toggling and adding execution subtasks, logging empirical evidence artifacts, changing ticket status inline, and deleting tickets with confirmation.

### Modified Capabilities

## Impact

- **Primary File**: `smarter_goal_command_center_jira_kanban_portfolio.html` (HTML `#modal-ticket-detail` lines 1141–1217; JS `openTicketDetail`, `renderDetailSubtasks`, `toggleDetailSubtask`, `addSubtaskToActiveTicket`, `handleModalStatusChange`, `saveActiveTicketEvidence`, `deleteActiveTicket` lines 2580–2701).
- **Related Capabilities**: Integrates with `tracker-kanban-board` (opens on ticket card click, updates card subtask ratio and `✓ Proof` badge), `tracker-goal-kpi-telemetry` (updates Goal KPIs on status, evidence, or deletion), `portfolio-persistence` (`savePortfolio`), and `global-ui-feedback-and-security` (`openConfirmDialog`, `showToast`, `escapeHtml`).
