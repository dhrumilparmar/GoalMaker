# Spec Delta

## Purpose

Defines the Ticket Detail Inspector modal (`#modal-ticket-detail`) for viewing a milestone's full 7-pillar SMARTER specification, checking off or adding execution subtasks, logging empirical evidence artifacts, changing workflow status inline, and deleting tickets with confirmation.

## ADDED Requirements

### Requirement: Modal header metadata, inline status selector, and dismissal
When `#modal-ticket-detail` opens, its header SHALL display `#td-id`, `#td-phase`, `{days} Days • {points} pts` (`#td-time`), a close (`✕`) button, and `#td-status-select` with all five workflow statuses (`Backlog`, `Ready`, `In Progress`, `In Review`, `Done`). Changing `#td-status-select` SHALL update `ticket.status`, save to `localStorage`, refresh Goal KPIs and the Kanban board, and show `{ticket.id} → {ticket.status}`.

#### Scenario: Opening modal and changing status inline
- **WHEN** the user opens `#modal-ticket-detail` for ticket `CLD-101` (status `Ready`, `3` days, `5` points, phase `Phase 1`) and selects `In Progress` in `#td-status-select`
- **THEN** `#td-id` displays `CLD-101`, `#td-phase` displays `Phase 1`, `#td-time` displays `3 Days • 5 pts`, `CLD-101.status` updates to `In Progress`, `localStorage` is updated, Goal KPIs and Kanban board re-render, and toast `CLD-101 → In Progress` is displayed

#### Scenario: Dismissing the modal
- **WHEN** the user clicks the `✕` close button in `#modal-ticket-detail`
- **THEN** `#modal-ticket-detail` closes without modifying ticket state

### Requirement: Title, industry benchmark callout, and 7-pillar SMARTER grid
The inspector SHALL display `ticket.title` (`#td-title`), `#td-fact` (defaulting to `"Verified against enterprise engineering SLA benchmarks."` when empty), and `#td-smarter-grid` rendering seven `.smarter-card` items (`S` `Specific`, `M` `Measurable`, `A` `Achievable`, `R` `Relevant`, `T` `Time-bound`, `E` `Emotion`, `R` `Reviewed (Proof Gate)`) with HTML-escaped values.

#### Scenario: Rendering 7-pillar SMARTER breakdown with benchmark fallback
- **WHEN** the user opens a ticket whose `fact` field is empty and whose `smarter` object contains all seven pillar values
- **THEN** `#td-title` displays the ticket title, `#td-fact` displays `"Verified against enterprise engineering SLA benchmarks."`, and `#td-smarter-grid` renders all 7 `.smarter-card` elements with their corresponding badges, labels, and escaped pillar descriptions

### Requirement: Execution subtasks checklist and inline addition
The Execution Subtasks panel SHALL display `#td-subtask-counter` (`{done}/{total}`) and interactive checkboxes that toggle `done`, persist to `localStorage`, apply `line-through` styling, and refresh the Kanban board. Submitting non-empty text via `#td-new-subtask` (`Enter` key or `+ Add`) SHALL append `{ text, done: false }`, clear the input, persist, and refresh both views.

#### Scenario: Toggling a subtask checkbox
- **WHEN** the user checks an incomplete subtask in a ticket with `0/2` subtasks completed
- **THEN** the subtask is marked `done: true`, `#td-subtask-counter` updates to `1/2`, the subtask text renders with `line-through` styling, `localStorage` is saved, and the Kanban board card counter updates to `1/2`

#### Scenario: Adding a new subtask via Enter key or Add button
- **WHEN** the user types `"Verify zero regressions"` into `#td-new-subtask` and presses `Enter` (or clicks `+ Add`)
- **THEN** `{ text: "Verify zero regressions", done: false }` is appended to `ticket.subtasks`, `#td-new-subtask` is cleared, `localStorage` is saved, and `#td-subtask-counter` and the Kanban board card counter reflect the incremented total

#### Scenario: Ignoring blank subtask input
- **WHEN** the user submits `#td-new-subtask` with only whitespace
- **THEN** no subtask is added and `localStorage` is not modified

### Requirement: Empirical evidence and proof log persistence
The Empirical Evidence & Proof Log panel SHALL pre-populate `#td-ev-url` (`type="url"`), `#td-ev-metric`, and `#td-ev-notes` from `ticket.evidence`. Clicking `Save Evidence Artifact` SHALL trim and save `{ url, metric, notes }`, persist to `localStorage`, refresh Goal KPIs (`VERIFIED EVIDENCE LOGS`) and the Kanban board (`✓ Proof` badge), and show `Evidence saved for {ticket.id}`.

#### Scenario: Saving empirical evidence artifact
- **WHEN** the user enters a PR URL in `#td-ev-url`, `"p99=118ms"` in `#td-ev-metric`, and notes in `#td-ev-notes`, then clicks `Save Evidence Artifact`
- **THEN** `ticket.evidence` stores the trimmed values, `localStorage` is updated, Goal KPIs (`VERIFIED EVIDENCE LOGS`) and the Kanban board (showing `✓ Proof` on the ticket card) refresh, and toast `Evidence saved for {ticket.id}` is displayed

### Requirement: Ticket deletion with confirmation dialog
Clicking the Delete Ticket button in the `#modal-ticket-detail` header SHALL open `#modal-confirm` requesting confirmation to permanently remove the active ticket from the active goal; confirming SHALL remove the ticket from `goal.tickets`, persist to `localStorage`, close `#modal-ticket-detail`, refresh Goal KPIs and the Kanban board, and display toast `Deleted ticket {ticket.id}`.

#### Scenario: Confirming ticket deletion
- **WHEN** the user clicks the Delete Ticket button for `CLD-101` and confirms in `#modal-confirm`
- **THEN** `CLD-101` is removed from `goal.tickets`, `localStorage` is saved, `#modal-ticket-detail` closes, Goal KPIs and the Kanban board re-render without `CLD-101`, and toast `Deleted ticket CLD-101` is displayed

#### Scenario: Canceling ticket deletion
- **WHEN** the user clicks the Delete Ticket button for `CLD-101` and cancels in `#modal-confirm`
- **THEN** `CLD-101` remains in `goal.tickets` and `#modal-ticket-detail` remains intact
