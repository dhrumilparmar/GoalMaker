# Design

## Context

See `proposal.md` for motivation and scope. All UI and state logic for the Goal-Specific Jira Kanban Tracker lives in the single-file application `smarter_goal_command_center_jira_kanban_portfolio.html`, where `activeTicketId` tracks the currently inspected ticket within `getActiveGoal()`.

## Goals / Non-Goals

**Goals:**
- Provide a clear, verifiable specification and validation checklist for `#modal-ticket-detail` covering 7-pillar SMARTER inspection, subtasks, empirical evidence logging, inline status changes, and confirmed deletion.
- Ensure every mutation inside the inspector (`toggleDetailSubtask`, `addSubtaskToActiveTicket`, `handleModalStatusChange`, `saveActiveTicketEvidence`, `deleteActiveTicket`) immediately persists via `savePortfolio()` and keeps Goal KPIs and Kanban board cards synchronized.

**Non-Goals:**
- Introducing external frameworks, multi-file bundling, or backend API persistence.
- Enforcing hard blocking of the `Done` status when evidence is empty (evidence remains an advisory "Gate for Done" tracked in Goal KPIs and card `✓ Proof` badges, matching existing behavior).

## Decisions

1. **Single-active-ticket modal state (`activeTicketId`)**: `openTicketDetail(ticketId)` stores `activeTicketId` in module scope and populates `#modal-ticket-detail` DOM elements directly rather than re-rendering the entire modal shell. This keeps input focus and scroll position predictable when toggling or adding subtasks.
2. **Immediate persistence on subtask and status mutations vs. explicit save for evidence**: Subtask toggles, subtask additions, and status dropdown changes persist immediately on interaction (`savePortfolio()`), whereas the 3-field evidence form (`#td-ev-url`, `#td-ev-metric`, `#td-ev-notes`) uses an explicit `Save Evidence Artifact` action so partial edits are not committed until the user confirms.
3. **XSS-safe rendering**: Dynamic ticket content rendered via `innerHTML` (`#td-smarter-grid` pillar values and `#td-subtasks-list` text) is passed through `escapeHtml(...)`; header metadata and title use `textContent` / `.value`.
4. **In-app confirmation dialog for deletion**: `deleteActiveTicket()` delegates to `openConfirmDialog(...)` (`#modal-confirm`) instead of `window.confirm()`, consistent with `global-ui-feedback-and-security`.

## Risks / Trade-offs

- **Unvalidated URL format on programmatic or non-form submission** → `#td-ev-url` uses `type="url"`, and `saveActiveTicketEvidence()` reads `.value.trim()` without `<form>` constraint validation, allowing empty or flexible artifact references while relying on `textContent`/`.value` assignment rather than `innerHTML` for safety.
- **Stale `activeTicketId` if modal is closed** → `openTicketDetail(ticketId)` always overwrites `activeTicketId` on open, and mutation handlers guard on `goal?.tickets.find(t => t.id === activeTicketId)` so no-op occurs if the ticket is missing.
