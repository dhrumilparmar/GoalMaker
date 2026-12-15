# smarter-ticket-creation Specification

## Purpose

Defines the Create SMARTER Micro-Milestone modal (`#modal-create-ticket`) for adding structured, time-boxed, measurable tickets with subtasks and verification gates to an active goal.

## Requirements

### Requirement: Modal initialization from active goal
When the Create SMARTER Micro-Milestone modal (`#modal-create-ticket`) is opened for an active goal, it SHALL set the goal badge (`#ct-goal-badge`) to `{goal.prefix} • NEW MILESTONE`, pre-fill the ticket ID (`#ct-id`) with `{goal.prefix}-{(goal.tickets.length || 0) + 101}`, populate `#ct-phase` with the deduplicated list of phases from the goal and its tickets, and open the modal.

#### Scenario: Opening modal for a goal with existing tickets and phases
- **WHEN** the user opens `#modal-create-ticket` for an active goal with prefix `CLD`, 7 existing tickets, and phases `["Phase 1: Foundations", "Phase 2: Production"]`
- **THEN** `#ct-goal-badge` displays `CLD • NEW MILESTONE`, `#ct-id` is pre-filled with `CLD-108`, `#ct-phase` lists each unique phase option once (escaped for HTML), and `#modal-create-ticket` becomes open

#### Scenario: Opening modal with no active goal
- **WHEN** the ticket creation trigger is invoked when no active goal is resolved
- **THEN** the modal SHALL NOT open

### Requirement: Core ticket metadata inputs and defaults
The modal SHALL collect required `Ticket ID *` (`#ct-id`, trimmed and uppercased), required `Phase / Epic *` (`#ct-phase`), `Priority` (`#ct-priority`: `Critical`, `High`, or `Medium`), required `Milestone Summary Title *` (`#ct-title`), `Duration (Days) *` (`#ct-days`, `1`–`21`, default `3`), `Story Points *` (`#ct-points`, `1`–`21`, default `5`), and `Timeline Label` (`#ct-timeline`, default `"Sprint Current"`, fallback `"Current Sprint"`).

#### Scenario: Submitting with default numeric and timeline values
- **WHEN** the user leaves `Duration (Days)` at `3`, `Story Points` at `5`, and clears `Timeline Label` before submitting
- **THEN** the created ticket records `days: 3`, `points: 5`, and `timeline: "Current Sprint"`

#### Scenario: Ticket ID normalization on submission
- **WHEN** the user enters `"  cld-108  "` in `#ct-id` and submits the form
- **THEN** the created ticket's `id` is stored as `"CLD-108"`

### Requirement: SMARTER seven-pillar capture and defaults
The modal SHALL require `Specific` (`#ct-specific`), `Measurable` (`#ct-measurable`), `Emotion` (`#ct-emotion`), and `Reviewed` (`#ct-reviewed`), default `Achievable` (`#ct-achievable`) to `{days} days × 3.5 hrs/day focused execution.`, default `Relevant` (`#ct-relevant`) to `Directly advances {goal.title}.`, and auto-generate `Time-bound` as `Completed within {days} days.`.

#### Scenario: Optional Achievable and Relevant fields left blank
- **WHEN** the user submits a valid ticket with `days` set to `4` for goal `"Cloud & AI Mastery"` while leaving `#ct-achievable` and `#ct-relevant` blank
- **THEN** the ticket's `smarter` object stores `achievable: "4 days × 3.5 hrs/day focused execution."`, `relevant: "Directly advances Cloud & AI Mastery."`, and `timeBound: "Completed within 4 days."`

#### Scenario: Optional Achievable and Relevant fields provided
- **WHEN** the user enters custom text in `#ct-achievable` and `#ct-relevant`
- **THEN** the ticket's `smarter` object stores the trimmed custom text for both fields while still setting `timeBound` to `Completed within {days} days.`

### Requirement: Industry benchmark rationale fallback
The modal SHALL provide an optional `Industry Benchmark Fact / Rationale` input (`#ct-fact`) that defaults to `"Production benchmark milestone engineered for verifiable portfolio mastery."` when submitted empty.

#### Scenario: Benchmark fact left blank on submission
- **WHEN** the user submits the form with `#ct-fact` empty or whitespace-only
- **THEN** the created ticket's `fact` field is `"Production benchmark milestone engineered for verifiable portfolio mastery."`

### Requirement: Subtask parsing and default seeding
The modal SHALL parse `Subtasks (One per line)` (`#ct-subtasks`) by splitting on newlines, trimming whitespace, and discarding empty lines, creating `{ text, done: false }` entries; if no non-empty lines remain, it SHALL seed two default subtasks: `"Implement core deliverable & automated tests"` and `"Capture quantitative KPI benchmark & commit proof"`.

#### Scenario: Custom multi-line subtasks entered
- **WHEN** the user enters `"Write unit tests\n\n  Run load benchmark  "` in `#ct-subtasks`
- **THEN** the created ticket's `subtasks` array contains `[{ text: "Write unit tests", done: false }, { text: "Run load benchmark", done: false }]`

#### Scenario: Subtasks textarea left empty
- **WHEN** the user submits the form with `#ct-subtasks` empty
- **THEN** the created ticket's `subtasks` array is seeded with the two default incomplete subtasks

### Requirement: Ticket creation submission, persistence, and UI refresh
On valid form submission, the system SHALL create the ticket with `status: "Ready"` and `evidence: { url: "", metric: "", notes: "" }`, prepend it to `goal.tickets`, persist the portfolio to `localStorage`, close and reset `#modal-create-ticket`, re-render the Goal KPIs and Kanban Board, and display the toast `Added {ticket.id} to {goal.title}`.

#### Scenario: Successful ticket creation updates board, KPIs, and storage
- **WHEN** the user submits a valid ticket `CLD-108` for goal `"Cloud & AI Mastery"`
- **THEN** `CLD-108` is prepended to `goal.tickets` with `status: "Ready"` and empty evidence, `localStorage` is updated, the modal closes and resets its inputs, Goal KPIs and the Kanban Board re-render showing `CLD-108` in the `Ready` column, and the toast `Added CLD-108 to Cloud & AI Mastery` is displayed
