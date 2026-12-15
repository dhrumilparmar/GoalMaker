# tracker-timeline-roadmap Specification

## Purpose

Provides a phase-by-phase master execution roadmap sub-view for the active goal, displaying timeline nodes, sprint-day and completion summaries, and clickable SMARTER ticket cards.

## Requirements

### Requirement: Roadmap header with goal context
When the Timeline Roadmap sub-view is rendered for the active goal, the system SHALL display the goal's timeframe pill, a heading formatted as `{title} — Master Execution Roadmap`, and the goal's outcome description.

#### Scenario: Rendering roadmap header for an active goal
- **WHEN** the user opens the Timeline Roadmap tab for a goal
- **THEN** the sub-view displays the goal's timeframe pill, `{title} — Master Execution Roadmap`, and the goal's outcome text

### Requirement: Phase timeline nodes with sprint-day and completion pills
The Timeline Roadmap sub-view SHALL render each unique phase from the goal's defined phases and its tickets' phase values as a timeline node with a vertical accent border and circular dot, displaying the phase name, a `{days} Sprint Days` pill summing ticket days in that phase, and a `{done}/{total} Done` pill.

#### Scenario: Summarizing phase sprint days and completion
- **WHEN** a phase contains 3 tickets totaling 10 sprint days and 1 ticket has status `Done`
- **THEN** that phase's timeline node displays `10 Sprint Days` and `1/3 Done`

### Requirement: Clickable phase ticket cards in roadmap
Inside each phase timeline node, the Timeline Roadmap sub-view SHALL render a grid of ticket cards displaying `{id} • {timeline}`, a status pill, the ticket title, `Measurable:` text from the ticket's SMARTER definition, and `Time-bound: {days} Days • Inspect SMARTER →`, and clicking any card SHALL open the ticket detail modal for that ticket.

#### Scenario: Inspecting a ticket from the roadmap
- **WHEN** the user clicks a ticket card in a phase's roadmap grid
- **THEN** the ticket detail inspector modal opens for that ticket
