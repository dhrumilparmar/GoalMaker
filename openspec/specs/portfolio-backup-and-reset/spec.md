# portfolio-backup-and-reset Specification

## Purpose

Defines JSON export and dual-schema import for portfolio backups alongside confirmation-gated goal deletion and full portfolio reset to built-in defaults.

## Requirements

### Requirement: Full workspace JSON export
The system SHALL allow exporting the entire `portfolio` object as a formatted JSON download named `smarter-goal-portfolio-YYYY-MM-DD.json` and display a confirmation toast.

#### Scenario: Exporting the complete multi-goal portfolio
- **WHEN** the user activates `Export JSON` in the portfolio toolbar
- **THEN** the browser downloads `smarter-goal-portfolio-YYYY-MM-DD.json` containing the serialized `portfolio` object and shows a toast notification

### Requirement: Single goal JSON export
The system SHALL allow exporting an individual goal object as a formatted JSON download named `smarter-goal-{goal.id}.json` and display a confirmation toast.

#### Scenario: Exporting a single goal from its card
- **WHEN** the user activates the export button on a goal card with `id` `"cloud-ai-engineer-8m"`
- **THEN** the browser downloads `smarter-goal-cloud-ai-engineer-8m.json` containing that goal object and shows a toast notification

### Requirement: Dual-schema JSON import and error handling
The system SHALL read a selected `.json` file, replace `portfolio` when `Array.isArray(data.goals)` holds, or upsert by matching `id` (else prepend) when `data.id && Array.isArray(data.tickets)` holds, then persist, re-render KPIs and the goal grid, show a success toast, and reset the file input value. Invalid JSON or unrecognized schemas SHALL show `"Invalid JSON format"`.

#### Scenario: Importing a full portfolio JSON backup
- **WHEN** the user selects a valid `.json` file containing a `goals` array
- **THEN** the system replaces `portfolio`, saves to `localStorage`, re-renders KPIs and `#goals-grid`, shows a success toast, and clears the file input

#### Scenario: Importing a single goal JSON file with a new ID
- **WHEN** the user selects a valid `.json` file with `id` and `tickets` array whose `id` is not in `portfolio.goals`
- **THEN** the system prepends the goal to `portfolio.goals`, saves to `localStorage`, re-renders KPIs and `#goals-grid`, shows a success toast, and clears the file input

#### Scenario: Importing a single goal JSON file with an existing ID
- **WHEN** the user selects a valid `.json` file with `id` and `tickets` array matching an existing goal in `portfolio.goals`
- **THEN** the system replaces that matching goal in place, saves to `localStorage`, re-renders KPIs and `#goals-grid`, and clears the file input

#### Scenario: Importing malformed JSON or invalid schema
- **WHEN** the user selects a file containing invalid JSON or an object lacking both `goals` and `(id, tickets)`
- **THEN** the existing portfolio remains unchanged, a toast displays `"Invalid JSON format"`, and the file input value is reset

### Requirement: Confirmation-gated goal deletion
Activating delete on a goal SHALL open `#modal-confirm` warning of permanent removal of the goal and its ticket count; on confirmation, the system SHALL remove the goal from `portfolio.goals`, save to `localStorage`, re-render KPIs and `#goals-grid`, and show a toast.

#### Scenario: Confirming deletion of a goal
- **WHEN** the user clicks the Delete Goal button on a goal with 4 tickets and clicks `Confirm` in `#modal-confirm`
- **THEN** the confirmation modal shows the goal title and `4` ticket count before deletion, removes the goal, persists to `localStorage`, updates KPIs and `#goals-grid`, and shows a removal toast

### Requirement: Confirmation-gated portfolio reset to defaults
Activating portfolio reset SHALL open `#modal-confirm` warning that all statuses and logs will be reset to the 3 pre-built goals; on confirmation, the system SHALL deep-clone `DEFAULT_PORTFOLIO`, save to `localStorage`, re-render KPIs and `#goals-grid`, and show a toast.

#### Scenario: Confirming portfolio reset to defaults
- **WHEN** the user clicks the Reset Portfolio button and clicks `Confirm` in `#modal-confirm`
- **THEN** `portfolio` is restored to a deep clone of `DEFAULT_PORTFOLIO`, saved to `localStorage`, KPIs and `#goals-grid` re-render, and a toast announces `"Portfolio restored to defaults"`
