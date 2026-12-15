# portfolio-kpi-telemetry Specification

## Purpose

Defines the Master Goals Portfolio top command bar and the aggregate four-card KPI telemetry strip calculated across all tracked goals and milestone tickets.

## Requirements

### Requirement: Portfolio topbar brand cluster and action controls
When the Master Goals Portfolio view (`#goals`) is active, the top command bar SHALL display the `SMARTER OS` brand badge, `Goal Command Center & Jira Kanban Portfolio` heading, and helper subtitle on the left, paired with `+ Create New Goal`, Light/Dark theme toggle, and Reset Portfolio buttons on the right.

#### Scenario: Rendering the portfolio topbar
- **WHEN** the user views the Master Goals Portfolio (`#goals`)
- **THEN** the topbar displays the brand logo, `SMARTER OS` pill, title, subtitle on the left, and the `Create New Goal`, theme toggle, and Reset Portfolio buttons on the right

### Requirement: Portfolio Goals count KPI chip
The KPI telemetry strip SHALL display a `PORTFOLIO GOALS` chip showing `{totalGoals} Tracked` with an `ACTIVE` badge, counting all goals currently in the portfolio regardless of active search or status filters.

#### Scenario: Portfolio contains three tracked goals
- **WHEN** the portfolio has 3 goals and a search filter narrows the visible grid to 1 goal
- **THEN** the `PORTFOLIO GOALS` KPI chip still displays `3 Tracked` with the `ACTIVE` badge

### Requirement: Overall Milestone Completion KPI chip
The KPI telemetry strip SHALL display an `OVERALL MILESTONE COMPLETION` chip showing `{pct}% ({done}/{total})` with a `VERIFIED` badge, where `pct` is the rounded percentage of `"Done"` tickets across all portfolio goals (`0% (0/0)` when no tickets exist).

#### Scenario: Portfolio has completed and remaining tickets
- **WHEN** the portfolio has 18 total tickets across all goals and 2 have status `"Done"`
- **THEN** the `OVERALL MILESTONE COMPLETION` KPI chip displays `11% (2/18)` with the `VERIFIED` badge

#### Scenario: Portfolio has zero tickets
- **WHEN** all goals in the portfolio have empty ticket lists
- **THEN** the `OVERALL MILESTONE COMPLETION` KPI chip displays `0% (0/0)`

### Requirement: Active In-Progress WIP KPI chip
The KPI telemetry strip SHALL display an `ACTIVE IN-PROGRESS WIP` chip showing `{wipCount} Tickets` with a `SPRINT` badge, counting every ticket across all goals whose status is `"In Progress"` or `"In Review"`.

#### Scenario: Counting WIP across In Progress and In Review
- **WHEN** the portfolio contains 2 tickets in `"In Progress"` and 1 ticket in `"In Review"`
- **THEN** the `ACTIVE IN-PROGRESS WIP` KPI chip displays `3 Tickets` with the `SPRINT` badge

### Requirement: Empirical Evidence Logged KPI chip
The KPI telemetry strip SHALL display an `EMPIRICAL EVIDENCE LOGGED` chip showing `{evidenceCount} Artifacts` with a `PROOFS` badge, counting tickets across all goals that have a non-empty `evidence.url`, `evidence.metric`, or `evidence.notes` field.

#### Scenario: Counting tickets with empirical evidence
- **WHEN** 2 tickets have non-empty evidence (`url`, `metric`, or `notes`) and 16 tickets have empty evidence fields
- **THEN** the `EMPIRICAL EVIDENCE LOGGED` KPI chip displays `2 Artifacts` with the `PROOFS` badge
