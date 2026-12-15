# Design

## Context

`smarter_goal_command_center_jira_kanban_portfolio.html` is a single-file client-side web application using vanilla HTML, CSS, and JavaScript with `localStorage` persistence (`savePortfolio()`). See `proposal.md` for motivation and `specs/smarter-ticket-creation/spec.md` for behavioral requirements.

The goal tracker view (`#tracker/<goalId>`) already exposes a `+ Create Ticket` button that calls `openCreateTicketModal()`, and global modal dismissal (`closeModal`, `closeBackdrop`, `Escape` key) and XSS sanitization (`escapeHtml`) are shared across all four application modals.

## Goals / Non-Goals

**Goals:**
- Implement `#modal-create-ticket` markup and form controls matching the application's `.modal-backdrop` / `.modal-dialog.modal-md` design system.
- Implement `openCreateTicketModal()` to derive goal-specific defaults (`#ct-goal-badge`, `#ct-id`, `#ct-phase`) safely from `getActiveGoal()`.
- Implement `handleCreateTicket(e)` to construct a complete SMARTER ticket object, prepend it to `goal.tickets`, persist state, reset UI, and refresh tracker KPIs and Kanban board.

**Non-Goals:**
- Editing existing tickets or inspecting ticket details (handled by `#modal-ticket-detail` in US-7).
- Enforcing unique ticket IDs across `goal.tickets` (beyond sequential auto-suggestion `(goal.tickets?.length || 0) + 101`).
- Changing the Kanban board, KPI ribbon, or modal backdrop/toast implementations.

## Decisions

- **Sequential ID suggestion via ticket count (`(goal.tickets?.length || 0) + 101`)**: Uses the existing array length offset by `101` rather than scanning max numeric suffix. Keeps initialization O(1) and matches the existing starter ticket numbering (`*-101`..`*-103`), while still allowing manual override in `#ct-id`.
- **Deduplicated phase union (`goal.phases` ∪ `goal.tickets[].phase`)**: Combines declared goal phases with any ad-hoc phases already present on tickets using `Set`, and escapes each `<option>` value and label with `escapeHtml()`. Ensures users can assign new tickets to any existing phase without duplicates or HTML injection.
- **Prepend new tickets via `goal.tickets.unshift(ticket)`**: Places newly created `Ready` tickets at the top of the `Ready` column for immediate visibility without requiring scrolling, consistent with `goal-creation-wizard` prepending new goals.
- **Client-side HTML5 constraint validation + JS fallbacks**: Uses native `required`, `min="1"`, `max="21"` attributes for immediate browser feedback, paired with JS `parseInt(..., 10) || default` and string fallbacks for optional SMARTER/fact/subtask fields so partial or whitespace-only optional inputs always produce valid ticket objects.

## Risks / Trade-offs

- **Ticket ID collision after deletion** → If a user deletes an earlier ticket and creates a new one, `(goal.tickets.length || 0) + 101` may suggest an ID that already exists in `goal.tickets`. Mitigation: `#ct-id` remains editable so the user can adjust the suggested ID if desired.
- **Form reset timing** → Calling `e.target.reset()` after `closeModal("modal-create-ticket")` clears user-entered values between submissions, while `openCreateTicketModal()` re-populates `#ct-id` and `#ct-phase` on next open.
