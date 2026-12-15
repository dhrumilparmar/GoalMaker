# Tasks

## 1. Document Shell, Design Tokens & Theme Persistence

- [x] 1.1 Verify `smarter_goal_command_center_jira_kanban_portfolio.html` defines `<html lang="en" class="dark">`, document title `SMARTER Goal Command Center & Jira Kanban Portfolio`, sticky `.topbar` (`z-index: 40`, `backdrop-filter: blur(12px)`), `.kpi-ribbon`, `.container` (`max-width: 1580px`), `6px` `::-webkit-scrollbar`, and responsive breakpoints (`820px` and `640px`), and confirm layout adapts cleanly in browser DevTools at desktop, `820px`, and `640px` viewports.
- [x] 1.2 Verify `:root` and `html.dark` CSS variables cover all surface, border, text, accent, status, shadow, radius, and font tokens, and verify `initTheme()` / `toggleTheme()` read/write `localStorage` key `smarter_goal_theme_v1` (defaulting to `"dark"`) by toggling the theme and reloading the page.

## 2. Portfolio Persistence & Seed Data

- [x] 2.1 Verify `DEFAULT_PORTFOLIO` contains `cloud-ai-engineer-8m` (11 tickets, `CAI-101` `Done` + evidence), `dist-systems-3m` (4 tickets, `SYS-101` `Done` + evidence), and `quant-exec-4m` (3 tickets) with all specified metadata.
- [x] 2.2 Verify `loadPortfolio()` reads `smarter_goal_portfolio_v1` and falls back to a deep clone of `DEFAULT_PORTFOLIO` (immediately persisted via `savePortfolio()`) when the key is missing, contains invalid JSON, or has an empty `goals` array, confirmed via DevTools Application/Console checks.

## 3. Hash-Based Client Routing

- [x] 3.1 Verify `handleRoute()` runs on `DOMContentLoaded` and `hashchange`, resolves `#tracker/<goalId>` (URL-decoding and stripping query strings), sets `activeGoalId`, and renders `#view-tracker` while hiding `#view-goals`, and verify `navigateToGoalTracker(goalId)` resets `activeTrackerTab = "kanban"`.
- [x] 3.2 Verify `#goals`, empty hash, unrecognized hashes, and unknown `<goalId>` values reset `activeGoalId = null`, normalize the URL hash to `#goals` via `history.replaceState`, and render `#view-goals`.

## 4. Global Feedback, Modals & XSS Sanitization

- [x] 4.1 Verify `#toast-banner` displays via `showToast(msg)` with a green dot indicator and auto-hides after `2600ms`, and verify `#modal-confirm` (`openConfirmDialog`) replaces native `confirm()` with `Cancel` and `#confirm-yes-btn` actions.
- [x] 4.2 Verify all four modals (`modal-create-goal`, `modal-create-ticket`, `modal-ticket-detail`, `modal-confirm`) close on `✕` click, backdrop click (`closeBackdrop`), and `Escape` key press, and verify `escapeHtml()` escapes `&`, `<`, `>`, and `"` for rendered goal/ticket strings without script execution.
