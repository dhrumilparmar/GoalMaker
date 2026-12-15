# tracker-goal-kpi-telemetry Specification

## Purpose

Defines the goal-scoped four-card KPI telemetry ribbon displayed in the tracker view to summarize completion, work-in-progress, time-boxed sprint days, and verified evidence logs.

## Requirements

### Requirement: Goal Completion KPI chip
When rendering KPIs for a goal, the KPI telemetry ribbon SHALL display a `GOAL COMPLETION` chip showing `{pct}% ({done}/{total})` with a `DONE` badge, where `pct` is the rounded percentage of tickets with status `Done` (`0% (0/0)` when the goal has no tickets).

#### Scenario: Goal with completed and pending tickets
- **WHEN** a goal has 4 tickets and 1 ticket has status `Done`
- **THEN** the `GOAL COMPLETION` chip displays `25% (1/4)` with a `DONE` badge

#### Scenario: Goal with zero tickets
- **WHEN** a goal has 0 tickets
- **THEN** the `GOAL COMPLETION` chip displays `0% (0/0)` with a `DONE` badge

### Requirement: Active Sprint WIP KPI chip
When rendering KPIs for a goal, the KPI telemetry ribbon SHALL display an `ACTIVE SPRINT WIP` chip showing `{wipCount} Tickets` with an `IN FLIGHT` badge, counting tickets in the goal whose status is `In Progress` or `In Review`.

#### Scenario: Counting In Progress and In Review tickets
- **WHEN** a goal has 2 `In Progress` tickets, 1 `In Review` ticket, and 3 `Backlog` tickets
- **THEN** the `ACTIVE SPRINT WIP` chip displays `3 Tickets` with an `IN FLIGHT` badge

### Requirement: Time-Boxed Sprint Days KPI chip
When rendering KPIs for a goal, the KPI telemetry ribbon SHALL display a `TIME-BOXED SPRINT DAYS` chip showing `{doneDays} / {totalDays} Days` and a `{hours} HRS` badge, where `totalDays` sums all ticket `days` values, `doneDays` sums `days` for `Done` tickets, and `hours` is `Math.round(doneDays * 3.5)`.

#### Scenario: Summing completed and total sprint days
- **WHEN** a goal has tickets totaling `20` days and `Done` tickets totaling `5` days
- **THEN** the `TIME-BOXED SPRINT DAYS` chip displays `5 / 20 Days` with an `18 HRS` badge

### Requirement: Verified Evidence Logs KPI chip
When rendering KPIs for a goal, the KPI telemetry ribbon SHALL display a `VERIFIED EVIDENCE LOGS` chip showing `{evCount} / {total}` with a `PROOFS` badge, counting tickets in the goal that have a non-empty `evidence.url`, `evidence.metric`, or `evidence.notes` field.

#### Scenario: Counting tickets with empirical evidence
- **WHEN** a goal has 6 tickets and 2 of them have at least one non-empty evidence field (`url`, `metric`, or `notes`)
- **THEN** the `VERIFIED EVIDENCE LOGS` chip displays `2 / 6` with a `PROOFS` badge
