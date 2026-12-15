# portfolio-goal-cards Specification

## Purpose

Defines live portfolio search, derived-status filtering, sorting, empty-state handling, and goal card rendering in the Master Goals Portfolio grid (`#goals-grid`).

## Requirements

### Requirement: Live case-insensitive portfolio search
The portfolio toolbar search input (`#goal-search`) SHALL filter displayed goal cards on every input event using a case-insensitive substring match across each goal's `title`, `category`, `outcome`, `timeframe`, and `prefix`.

#### Scenario: Filtering goals by case-insensitive keyword
- **WHEN** the user types `"cai"` into `#goal-search`
- **THEN** only goals whose `title`, `category`, `outcome`, `timeframe`, or `prefix` contain `"cai"` (case-insensitive) remain visible in `#goals-grid`

### Requirement: Derived goal status computation and filtering
Each goal's computed status SHALL evaluate to `"Completed"` when `pct === 100` and it has at least one ticket, or fall back to `goal.status` (defaulting to `"Active"`). The status filter (`#goal-filter-status`) SHALL support `ALL`, `Active`, `Planning`, and `Completed` against that computed status.

#### Scenario: Goal automatically treated as Completed at 100% milestones
- **WHEN** a goal with stored status `"Active"` has all of its tickets in `"Done"` (`tickets.length > 0`)
- **THEN** its status pill displays `"Completed"` and it appears when `#goal-filter-status` is set to `"Completed"`

#### Scenario: Goal with zero tickets retains stored or default Active status
- **WHEN** a goal has zero tickets and no explicit `status` field
- **THEN** its computed status is `"Active"` rather than `"Completed"`

### Requirement: Portfolio sorting modes
The portfolio sort selector (`#goal-sort`) SHALL support `default` (original portfolio array order), `progress-desc` (highest completion percentage first), `progress-asc` (lowest completion percentage first), and `tickets-desc` (most milestone tickets first).

#### Scenario: Sorting by highest completion percentage
- **WHEN** the user selects `progress-desc` in `#goal-sort`
- **THEN** `#goals-grid` orders goal cards from highest completion percentage to lowest

### Requirement: Empty state when no goals match filters
When zero goals match the active search and status filters, `#goals-grid` SHALL render a full-width centered `"No Matching Goals Found"` panel containing a `+ Create New Goal` button.

#### Scenario: Search query matches no goals
- **WHEN** the user enters a search query that matches zero goals
- **THEN** `#goals-grid` displays `"No Matching Goals Found"` and a `+ Create New Goal` button

### Requirement: Goal card anatomy and navigation
Each goal card in `#goals-grid` SHALL be clickable to open `#tracker/<goalId>` and SHALL display a `4px` top accent bar (`goal.accentColor`, fallback `#6366f1`), `category`, `timeframe`, and computed status pills (`pill-success` for `Completed`, `pill-accent` for `Active`, `pill-warn` for `Planning`), `title`, 2-line clamped `outcome`, and italicized `emotion` quote.

#### Scenario: Clicking a goal card navigates to its Kanban tracker
- **WHEN** the user clicks anywhere on a goal card outside its action footer
- **THEN** the application navigates to `#tracker/<goalId>`

### Requirement: Segmented pipeline distribution bar
Each goal card SHALL display a header showing `{pct}% ({cDone}/{total})` and a proportional segmented bar across `Done` (green), `In Review` (purple), `In Progress` (amber), `Ready` (blue), and `Backlog` (gray), with a hover tooltip listing exact counts for all five statuses.

#### Scenario: Inspecting milestone distribution on a goal card
- **WHEN** a goal has tickets across multiple Kanban statuses
- **THEN** the segmented bar renders proportional colored segments for each non-zero status and its `title` attribute lists `Done`, `Review`, `In Progress`, `Ready`, and `Backlog` counts

### Requirement: Next Up milestone and evidence summary box
Each goal card SHALL display `{evCount} Evidence Logs` and highlight the first `"In Progress"` ticket, else the first `"Ready"` ticket, else the first non-`"Done"` ticket as `Next Up ({status})` with `{id}: {title}`, or `"All Milestones Completed"` / `"100% of SMARTER milestones verified!"` when all tickets are `"Done"`.

#### Scenario: Goal with an In Progress ticket
- **WHEN** a goal has both `"Ready"` and `"In Progress"` tickets
- **THEN** the Next Up box shows `Next Up (In Progress)` and the first `"In Progress"` ticket's ID and title

#### Scenario: Goal with all milestones Done
- **WHEN** every ticket in a goal has status `"Done"`
- **THEN** the Next Up box displays `"All Milestones Completed"` and `"100% of SMARTER milestones verified!"`

### Requirement: Non-bubbling goal card action footer
Each goal card footer SHALL stop click propagation so activating the Export Single Goal JSON button, Delete Goal button, or `Open Jira Kanban →` button executes its respective action without triggering the card's outer click handler twice.

#### Scenario: Clicking Export or Delete in the card footer
- **WHEN** the user clicks the Export Single Goal JSON button or Delete Goal button in a card footer
- **THEN** only the export or delete confirmation action runs and the application does not navigate to `#tracker/<goalId>`
