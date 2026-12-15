# Design

## Context

`smarter_goal_command_center_jira_kanban_portfolio.html` is a zero-dependency, single-file client-side web application using vanilla JavaScript and `localStorage` (`smarter_goal_portfolio_v1`). See `proposal.md` for motivation and `specs/` for behavioral contracts.

The Master Goals Portfolio view (`#goals`) already provides KPI telemetry (`renderPortfolioKPIs`), goal cards (`renderGoalsDashboard`), persistence (`savePortfolio`, `DEFAULT_PORTFOLIO`), toast notifications (`showToast`), hash navigation (`navigateToGoalTracker`), and a shared confirmation modal (`#modal-confirm`). This design wires goal creation, JSON backup/restore, deletion, and reset into those existing primitives.

## Goals / Non-Goals

**Goals:**
- Provide an in-app Create New Goal modal (`#modal-create-goal`) that produces a complete goal object (with optional 3-ticket SMARTER starter seed) and transitions immediately to its Kanban tracker.
- Support client-side JSON export and dual-schema import (full portfolio and single goal) using browser `Blob` + `FileReader` APIs with no backend dependency.
- Gate destructive actions (goal deletion and full portfolio reset) behind the shared `#modal-confirm` dialog.

**Non-Goals:**
- Server-side storage, cloud sync, or multi-user conflict resolution.
- Schema migration across incompatible legacy formats beyond validating `Array.isArray(data.goals)` or `data.id && Array.isArray(data.tickets)`.
- Editing an existing goal's top-level metadata after creation (deferred outside US-3).

## Decisions

- **Single-file modal & handler architecture**: Keep `#modal-create-goal` and `#modal-confirm` in the root HTML and handle submissions via inline `onsubmit`/`onclick` handlers (`handleCreateGoal`, `exportWorkspaceJSON`, `exportSingleGoalJSON`, `importWorkspaceJSON`, `confirmDeleteGoal`, `confirmResetAll`) to match the rest of the single-file app without introducing a build step.
  - *Alternative considered*: Componentizing into external ES modules. Rejected because the application is intentionally distributed as a standalone HTML file.
- **Slug + 4-digit timestamp ID generation**: Generate `goalId` from the lowercased, hyphenated title plus `Date.now().toString().slice(-4)` so IDs are human-readable in `#tracker/<goalId>` URLs and export filenames while avoiding collisions on similarly titled goals.
  - *Alternative considered*: Random UUIDs. Rejected because readable slugs improve shareable URLs and exported `smarter-goal-{goal.id}.json` filenames.
- **Dual-schema JSON import detection**: Inspect parsed JSON for `Array.isArray(data.goals)` (full portfolio replacement) first, then `data.id && Array.isArray(data.tickets)` (single-goal upsert by `id` or prepend). Reset `e.target.value = ""` unconditionally after scheduling `reader.readAsText(file)` so re-importing the same filename triggers `onchange` again.
  - *Alternative considered*: Separate import buttons for workspace vs. single goal. Rejected to keep the toolbar compact with a single `Import JSON` control.
- **Shared confirmation modal (`openConfirmDialog`)**: Parameterize `#modal-confirm` with `title`, `message`, and an `onYes` callback assigned to `#confirm-yes-btn.onclick`, closing the modal before invoking `onYes()`.
  - *Alternative considered*: Native `window.confirm()`. Rejected by `global-ui-feedback-and-security` requirements.

## Risks / Trade-offs

- **Importing untrusted JSON with missing optional fields**: `importWorkspaceJSON` checks top-level structure (`goals` array or `id` + `tickets` array) rather than deep-validating every nested SMARTER field → *Mitigation*: Existing renderers use defensive fallbacks (`tickets || []`, `status || "Active"`) and `escapeHtml()` on rendered strings.
- **4-digit timestamp suffix collision**: Creating two goals with identical titles within the same 10-second window (unlikely for manual form entry) could produce the same suffix → *Mitigation*: Acceptable for interactive single-user creation.
- **Starter ticket phase slicing**: `starter3` mode generates tickets for `phases.slice(0, 3)`; if a user enters fewer than 3 phases, fewer than 3 starter tickets are created (1 per available phase) → *Mitigation*: Matches the "1 per Phase (first 3 phases)" contract and guarantees every starter ticket belongs to a valid phase.
