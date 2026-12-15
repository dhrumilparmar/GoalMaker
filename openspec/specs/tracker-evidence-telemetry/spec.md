# tracker-evidence-telemetry Specification

## Purpose

Provides per-phase epic completion telemetry bars and a centralized Evidence Vault listing all tickets with logged empirical proof for the active goal.

## Requirements

### Requirement: Per-phase epic telemetry progress grid
When the Evidence & Telemetry sub-view is rendered for the active goal, the system SHALL render a responsive grid of per-phase telemetry cards covering every unique phase from the goal and its tickets, each showing `{done}/{total} ({pct}%)` and a green completion progress bar.

#### Scenario: Calculating phase completion percentage
- **WHEN** a phase has 4 tickets and 2 have status `Done`
- **THEN** its telemetry card displays `2/4 (50%)` and renders the green progress bar at `50%` width

#### Scenario: Phase with zero tickets
- **WHEN** a defined phase has 0 tickets
- **THEN** its telemetry card displays `0/0 (0%)` with a `0%` progress bar

### Requirement: Evidence Vault artifact listing and empty state
The Evidence & Telemetry sub-view SHALL display a heading with the count of tickets that have at least one logged evidence field (`url`, `metric`, or `notes`); when zero such tickets exist, it SHALL display a dashed empty-state box, and otherwise it SHALL render clickable ticket cards showing `id`, `title`, `status`, `Measured KPI` (when `metric` is present), `url` (when present), and `notes` (when present).

#### Scenario: Displaying empty state when no evidence is logged
- **WHEN** no ticket in the active goal has `evidence.url`, `evidence.metric`, or `evidence.notes`
- **THEN** the Evidence Vault shows count `0` and renders the dashed empty-state prompt

#### Scenario: Opening ticket detail from an Evidence Vault card
- **WHEN** a ticket has logged evidence and the user clicks its card in the Evidence Vault
- **THEN** the ticket detail inspector modal opens for that ticket
