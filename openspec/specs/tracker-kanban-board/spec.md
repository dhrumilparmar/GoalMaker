# tracker-kanban-board Specification

## Purpose

Defines the five-column Jira-style Kanban board in the goal tracker view, including live multi-criteria ticket filtering, ticket card anatomy, and HTML5 drag-and-drop workflow transitions.

## Requirements

### Requirement: Five-column Kanban workflow layout
When the Kanban Board sub-view renders for a goal, the board SHALL display five workflow columns in order—`Backlog` (`Backlog`), `Ready` (`Ready for Sprint`), `In Progress` (`In Progress`), `In Review` (`Evidence Review`), and `Done` (`Done (Verified)`)—each showing a colored status dot and a live count of filtered tickets in that column.

#### Scenario: Rendering all five workflow columns with counts
- **WHEN** a goal has 1 `Backlog`, 2 `Ready`, 1 `In Progress`, 0 `In Review`, and 1 `Done` ticket with no active filters
- **THEN** the board displays all five columns with their status dots and header counts `1`, `2`, `1`, `0`, and `1` respectively

### Requirement: Empty Kanban column placeholder
When a Kanban column contains zero tickets matching the current filters, the column body SHALL display a dashed `"Drop ticket here"` placeholder.

#### Scenario: Column has no matching tickets
- **WHEN** a workflow column has 0 tickets after filtering
- **THEN** the column displays the dashed `"Drop ticket here"` placeholder instead of ticket cards

### Requirement: Live keyword search filtering
Typing into the Kanban search input SHALL filter visible tickets in real time across each ticket's `id`, `title`, SMARTER `specific`, SMARTER `measurable`, and `phase` fields (case-insensitive) and update every column's count.

#### Scenario: Searching by measurable KPI text
- **WHEN** the user types `"latency"` into the Kanban search input
- **THEN** only tickets whose `id`, `title`, `specific`, `measurable`, or `phase` contains `"latency"` remain visible and column counts update immediately

### Requirement: Phase and priority dropdown filtering
Selecting a phase from the phase filter dropdown or a priority (`Critical`, `High`, or `Medium`) from the priority filter dropdown SHALL filter visible tickets to those matching all active filter criteria, with `ALL` clearing that filter dimension.

#### Scenario: Combining phase and priority filters
- **WHEN** the user selects a specific phase and selects `Critical` priority
- **THEN** only tickets belonging to that phase with `Critical` priority are displayed across the five columns

### Requirement: Ticket card summary anatomy
Each ticket card on the Kanban board SHALL be draggable, open the ticket detail inspector when clicked, display a top row with a phase pill truncated at `165px` and a `{days}d` duration pill, a body with the ticket title and a 2-line clamped `KPI:` box showing the SMARTER `measurable` target, and a footer with a color-coded priority triangle (`▲`), ticket `id`, and `{points}p` story points pill.

#### Scenario: Rendering a Critical priority ticket card
- **WHEN** a ticket has priority `Critical`, phase `"Phase 1: Core"`, duration `4`, measurable KPI `"< 200ms p95"`, and `5` story points
- **THEN** its card displays the truncated phase pill, `4d`, the title, `KPI: < 200ms p95`, a red (`--danger`) `▲` indicator, the ticket `id`, and `5p`, and clicking the card opens its detail inspector

### Requirement: Ticket card conditional evidence and subtask indicators
Each ticket card footer SHALL display a green `✓ Proof` indicator when the ticket has non-empty evidence (`url`, `metric`, or `notes`) and a `{done}/{total}` subtask ratio when the ticket has one or more subtasks.

#### Scenario: Ticket with logged evidence and partial subtasks
- **WHEN** a ticket has an evidence metric recorded and 2 of 3 subtasks completed
- **THEN** the card footer displays `✓ Proof` and `2/3` alongside the ticket `id` and story points pill

#### Scenario: Ticket without evidence or subtasks
- **WHEN** a ticket has no evidence fields populated and 0 subtasks
- **THEN** neither `✓ Proof` nor a subtask ratio is shown in the card footer

### Requirement: HTML5 drag-and-drop visual feedback
Starting a drag on a ticket card SHALL mark the card as dragging with move semantics, dragging over a Kanban column SHALL highlight the target column, and leaving or ending the drag SHALL remove all drag-over and dragging visual states.

#### Scenario: Hovering a dragged card over a target column
- **WHEN** the user drags a ticket card over the `In Progress` column and then moves away without dropping
- **THEN** the `In Progress` column gains the drag-over highlight while hovered and loses it on drag leave or drag end

### Requirement: HTML5 drag-and-drop status transition and persistence
Dropping a dragged ticket card onto a Kanban column with a different status SHALL update the ticket's `status` to the target column's status, persist the portfolio to `localStorage`, refresh the goal KPIs and Kanban board, and display a `Moved {ticket.id} → {newStatus}` toast notification.

#### Scenario: Moving a ticket from Ready to In Progress
- **WHEN** the user drags ticket `GL-03` from `Ready` and drops it onto `In Progress`
- **THEN** `GL-03`'s status becomes `In Progress`, the portfolio is saved to `localStorage`, the goal KPIs and Kanban column counts update, and a toast `Moved GL-03 → In Progress` is displayed

#### Scenario: Dropping a ticket onto its current column
- **WHEN** the user drops ticket `GL-03` onto the `Ready` column it already belongs to
- **THEN** no status change, save, or toast notification occurs
