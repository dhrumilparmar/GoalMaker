# hash-routing Specification

## Purpose

Defines client-side hash-based navigation between the master portfolio dashboard and individual goal tracker views.

## Requirements

### Requirement: Hash route lifecycle listeners
The router SHALL evaluate the current URL hash on initial document load (`DOMContentLoaded`) and on every subsequent `hashchange` event.

#### Scenario: Navigating via browser back/forward or direct URL hash
- **WHEN** the browser URL hash changes or the page loads with a hash fragment
- **THEN** the router resolves the active view corresponding to the current hash

### Requirement: Tracker route resolution and query stripping
When the URL hash starts with `#tracker/`, the router SHALL URL-decode the `<goalId>` segment after stripping any query string (`?...`), locate the matching goal in the portfolio, set it as the active goal, and render the goal tracker view (`#view-tracker`).

#### Scenario: Navigating to an existing goal tracker
- **WHEN** the URL hash is `#tracker/cloud-ai-engineer-8m` (or includes URL-encoded characters or a trailing query string such as `?tab=1`)
- **THEN** the router resolves `cloud-ai-engineer-8m`, sets it as active, hides `#view-goals`, and renders `#view-tracker` for that goal

### Requirement: Default tracker tab reset on goal card navigation
When the user navigates to a goal tracker from the portfolio dashboard, the active tracker tab SHALL reset to `"kanban"` before updating the hash to `#tracker/<goalId>`.

#### Scenario: Opening a goal after previously viewing another tab
- **WHEN** the user clicks a goal card to open its tracker
- **THEN** the tracker opens on the `"kanban"` tab regardless of which tab was previously active

### Requirement: Portfolio fallback and URL normalization
When the URL hash is `#goals`, empty, unrecognized, or references a non-existent `<goalId>`, the router SHALL reset the active goal to `null`, normalize the browser URL hash to `#goals` via `history.replaceState` if it is not already `#goals`, and render `#view-goals`.

#### Scenario: Initial visit with no hash
- **WHEN** the application loads with an empty hash (`""`)
- **THEN** the URL is normalized to `#goals`, active goal is `null`, and `#view-goals` is rendered

#### Scenario: Unknown goal ID in tracker route
- **WHEN** the URL hash is `#tracker/non-existent-goal`
- **THEN** the router resets the active goal to `null`, replaces the URL hash with `#goals`, and renders `#view-goals`
