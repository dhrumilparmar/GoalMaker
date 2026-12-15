# tracker-weekly-audit Specification

## Purpose

Provides an interactive 6-item Weekly SMARTER Sprint Audit checklist persisted per goal in localStorage, with a verified count badge and a reset action.

## Requirements

### Requirement: Weekly SMARTER audit header and verified count badge
When the Weekly SMARTER Audit sub-view is rendered for the active goal, the system SHALL display the heading `Weekly SMARTER Sprint Audit Protocol`, a `{checkedCount}/6 Verified` badge reflecting how many of the 6 predefined checklist items are checked for that goal, and a `Reset Checklist` button.

#### Scenario: Rendering audit header with partial verification
- **WHEN** 2 of the 6 checklist items are marked checked for the active goal
- **THEN** the audit header displays `2/6 Verified` alongside the `Reset Checklist` button

### Requirement: Interactive 6-item audit checklist with per-goal persistence
The Weekly SMARTER Audit sub-view SHALL render the 6 predefined `WEEKLY_AUDIT_CHECKLIST` items (`w-1` through `w-6`) as interactive checkboxes with `line-through` text styling when checked, and toggling any item SHALL update `goal.auditChecks[itemId]`, persist the portfolio to `localStorage`, and re-render the audit sub-view.

#### Scenario: Toggling a checklist item on
- **WHEN** the user checks an unchecked audit item
- **THEN** `goal.auditChecks` records the item as checked, the portfolio is saved to `localStorage`, the item label renders with `line-through` styling, and the verified count increments

#### Scenario: Preserving audit state across goals
- **WHEN** the user checks items on Goal A and switches to Goal B
- **THEN** Goal B displays its own independent `auditChecks` state without inheriting Goal A's checkmarks

### Requirement: Resetting the weekly audit checklist
When the user clicks the `Reset Checklist` button, the system SHALL clear `goal.auditChecks` for the active goal, persist the portfolio to `localStorage`, re-render the audit sub-view with `0/6 Verified`, and display a confirmation toast.

#### Scenario: Clearing all checked items via Reset Checklist
- **WHEN** the active goal has checked audit items and the user clicks `Reset Checklist`
- **THEN** all 6 checkboxes become unchecked, the badge updates to `0/6 Verified`, `localStorage` is updated, and the toast `Weekly sprint audit cleared` is displayed
