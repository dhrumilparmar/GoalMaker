# Design

## Context

`smarter_goal_command_center_jira_kanban_portfolio.html` is a zero-build, single-file vanilla HTML/CSS/JS application. See `proposal.md` for motivation and `specs/` for behavioral requirements.

In the `#goals` view (`#view-goals`), the shell renders:
- A shared sticky topbar (`#header-left-cluster`, `#header-right-actions`) populated dynamically by `renderGoalsShell()`.
- A shared KPI strip (`#kpi-strip-container`) populated by `renderPortfolioKPIs()`.
- A static toolbar (`#goal-search`, `#goal-filter-status`, `#goal-sort`, plus Export/Import JSON controls) and a responsive card grid (`#goals-grid`) populated by `renderGoalsDashboard()`.

## Goals / Non-Goals

**Goals:**
- Keep portfolio KPI aggregation and goal card rendering purely derived from in-memory `portfolio.goals` state on every render pass.
- Ensure all user-authored goal and ticket strings interpolated into `#goals-grid` pass through `escapeHtml(...)` to prevent XSS.
- Keep `#goals` view rendering decoupled from `#view-tracker` while preserving seamless hash navigation via `navigateToGoalTracker(goalId)`.

**Non-Goals:**
- Implementing goal creation, JSON export/import, goal deletion, or portfolio reset internals (covered by US-3).
- Implementing `#view-tracker` Kanban columns, drag-and-drop, or ticket modals (covered by US-4 through US-8).
- Persisting search queries or sort/filter selections across page reloads.

## Decisions

1. **Derived `_computedStatus` at render time rather than mutating stored `goal.status`**
   - *Choice*: Compute `_pct`, `_done`, `_total`, and `_computedStatus` on a mapped projection of `portfolio.goals` inside `renderGoalsDashboard()` (`pct === 100 && tks.length > 0 ? "Completed" : (g.status || "Active")`).
   - *Rationale*: Keeps `portfolio.goals` clean in `localStorage` and automatically reflects ticket status transitions (e.g., moving the last ticket out of `"Done"` immediately reverts `"Completed"` back to `"Active"` without extra state-sync hooks).
   - *Alternative considered*: Updating `goal.status` on every ticket mutation, which risks stale status if tickets are imported or edited externally.

2. **Full-grid `innerHTML` re-render on filter/sort/mutation**
   - *Choice*: Recompute the filtered/sorted list and replace `#goals-grid.innerHTML` on `oninput` / `onchange` and after portfolio mutations.
   - *Rationale*: Portfolio size is small (typically 3–20 goals), so full string-template rendering is instantaneous, stateless, and avoids DOM-diffing complexity.
   - *Alternative considered*: Incremental DOM node reordering and show/hide toggling, which adds statefulness for negligible gain.

3. **Zero-ticket guard (`Math.max(tks.length, 1)`) for segmented bar widths**
   - *Choice*: Use `total = Math.max(tks.length, 1)` when computing segment percentage widths, while displaying `tks.length` in the `{pct}% ({cDone}/{tks.length})` header.
   - *Rationale*: Prevents `0 / 0` (`NaN%`) CSS width values on newly created goals with zero tickets while keeping displayed counts accurate.

4. **Event propagation isolation on card action footer**
   - *Choice*: Attach `onclick="event.stopPropagation()"` on `.goal-card-footer` inside the clickable `<article class="goal-card">`.
   - *Rationale*: Allows the entire card surface to act as a navigation target to `#tracker/<goalId>` while keeping Export and Delete buttons isolated.

## Risks / Trade-offs

- **String interpolation with unescaped `g.id` or `g.accentColor` in inline attributes** → `g.id` is used in `onclick="navigateToGoalTracker('${g.id}')"` and `g.accentColor` in inline `style`. Mitigation: keep goal IDs slugified/alphanumeric and validate/sanitize color values on goal creation.
- **Synchronous `oninput` re-render on `#goal-search`** → For very large portfolios (hundreds of goals), keystroke-by-keystroke full DOM replacement could cause input lag. Mitigation: acceptable for personal goal portfolios; if needed later, a 100ms debounce can wrap `renderGoalsDashboard()`.
