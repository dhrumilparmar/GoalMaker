# app-shell-and-theme Specification

## Purpose

Defines the standalone HTML5 application shell, responsive layout structure, design token system, and persistent light/dark theme switching.

## Requirements

### Requirement: Standalone HTML5 document and default dark shell
The application SHALL be delivered as a self-contained HTML5 document titled `SMARTER Goal Command Center & Jira Kanban Portfolio` with English language metadata and dark theme enabled by default on initial render.

#### Scenario: Initial document load
- **WHEN** the HTML document is opened in a browser without prior user preferences
- **THEN** the document title is `SMARTER Goal Command Center & Jira Kanban Portfolio` and dark mode is active by default

### Requirement: Sticky command bar, KPI ribbon, and centered content container
The layout shell SHALL render a sticky top command bar (`z-index: 40`, backdrop blur `12px`) and a KPI telemetry ribbon above the main content container constrained to a maximum width of `1580px`, with `6px` custom scrollbars.

#### Scenario: Scrolling down a long goal board or portfolio
- **WHEN** the user scrolls vertically through the main content area
- **THEN** the top command bar remains pinned to the top of the viewport above scrolling content

### Requirement: Responsive layout breakpoints
The layout SHALL adapt multi-column grids to single-column layouts at defined viewport widths: two-column modal layouts and the goals grid SHALL collapse to 1 column at `max-width: 820px`, and 2-column and 3-column form grids SHALL collapse to 1 column at `max-width: 640px`.

#### Scenario: Tablet or narrow desktop viewport (<= 820px)
- **WHEN** the viewport width is `820px` or narrower
- **THEN** the goals grid and two-column modal layouts render in a single column

#### Scenario: Mobile viewport (<= 640px)
- **WHEN** the viewport width is `640px` or narrower
- **THEN** two-column and three-column form grids render in a single column

### Requirement: Light and dark design token sets
The stylesheet SHALL define CSS custom properties for light mode (`:root`) and dark mode (`html.dark`) covering surface backgrounds, borders, text hierarchy, accent colors, semantic status colors (backlog, ready, progress, review, done, danger), elevation shadows, border radii, and sans/monospace font stacks.

#### Scenario: Switching between light and dark themes
- **WHEN** the root element transitions between light mode and `html.dark`
- **THEN** all surface, text, border, accent, and status tokens update consistently across the interface

### Requirement: Persistent theme initialization and toggling
The application SHALL initialize the active theme from `localStorage` key `smarter_goal_theme_v1` (defaulting to `"dark"` when unset) and persist `"dark"` or `"light"` to `smarter_goal_theme_v1` whenever the user toggles the theme.

#### Scenario: First visit with no stored theme preference
- **WHEN** `smarter_goal_theme_v1` is not present in `localStorage` on page load
- **THEN** the application activates dark mode

#### Scenario: Returning visit with saved light theme
- **WHEN** `smarter_goal_theme_v1` is `"light"` in `localStorage` on page load
- **THEN** the application removes dark mode and renders in light mode

#### Scenario: User toggles theme
- **WHEN** the user activates the theme toggle control
- **THEN** the active theme flips between dark and light and `localStorage` key `smarter_goal_theme_v1` is updated to `"dark"` or `"light"`
