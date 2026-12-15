# tracker-shell-and-navigation Specification

## Purpose

Defines the goal-specific tracker shell, contextual breadcrumb header, header actions, phase filter initialization, and four-tab sub-view navigation for an individual goal tracker.

## Requirements

### Requirement: Contextual breadcrumb header and goal metadata
When the goal tracker view is rendered for a goal, the left header cluster SHALL display a `← All Goals` navigation button, a `/` separator, a monospace pill showing the goal's prefix, the goal's title truncated with ellipsis at `max-width: 520px`, and a subtitle showing `{timeframe} • Start: {startDate} • {category}`.

#### Scenario: Opening a goal tracker with a long title
- **WHEN** the user navigates to a goal whose title exceeds `520px` in width
- **THEN** the header displays `← All Goals /`, the goal prefix pill, the title truncated with an ellipsis at `520px`, and the timeframe, start date, and category subtitle

#### Scenario: Returning to the portfolio via breadcrumb
- **WHEN** the user clicks the `← All Goals` button in the tracker header
- **THEN** the application navigates back to the Master Goals Portfolio view

### Requirement: Tracker header primary and theme actions
When the goal tracker view is active, the right header action cluster SHALL display a primary `+ Create Ticket` button that opens the ticket creation modal and a Light/Dark theme toggle button.

#### Scenario: Triggering ticket creation from the tracker header
- **WHEN** the user clicks the `+ Create Ticket` button in the tracker header
- **THEN** the ticket creation modal opens for the active goal

#### Scenario: Toggling theme from the tracker header
- **WHEN** the user clicks the Light/Dark theme toggle button in the tracker header
- **THEN** the application toggles between light and dark themes

### Requirement: Goal-specific phase filter options
When the tracker shell renders for a goal, the phase filter dropdown SHALL be populated with a default `All Phases / Epics` option followed by the deduplicated set of phases from the goal's defined phases and its tickets' phase values.

#### Scenario: Populating phase filter options from goal and tickets
- **WHEN** a goal has defined phases and tickets with phase assignments
- **THEN** the phase filter dropdown lists `All Phases / Epics` followed by each unique phase name without duplicates

### Requirement: Four-tab sub-view navigation
The tracker toolbar SHALL provide four sub-navigation tabs—`Kanban Board`, `Timeline Roadmap`, `Evidence & Telemetry`, and `Weekly SMARTER Audit`—and switching tabs SHALL activate the selected tab button, reveal only its corresponding sub-view, and render that sub-view for the active goal.

#### Scenario: Switching to a non-Kanban sub-view
- **WHEN** the user selects the `Timeline Roadmap`, `Evidence & Telemetry`, or `Weekly SMARTER Audit` tab
- **THEN** only the selected tab button is marked active, only its sub-view section is visible, and that sub-view renders for the active goal

### Requirement: Kanban filter bar visibility scoped to Kanban tab
The ticket search and filter bar SHALL be visible only when the `Kanban Board` tab is active and SHALL be hidden on `Timeline Roadmap`, `Evidence & Telemetry`, and `Weekly SMARTER Audit` tabs.

#### Scenario: Hiding ticket filters outside the Kanban tab
- **WHEN** the user switches from `Kanban Board` to `Evidence & Telemetry`
- **THEN** the Kanban filter bar is hidden, and switching back to `Kanban Board` makes it visible again
