# US-1: Application Shell, Theme System, LocalStorage Persistence & Hash Routing

**Workstream:** Core Shell, Persistence, Routing & Design System  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user managing multiple engineering goals in a standalone browser app  
**I want** the application to load a persistent portfolio with light/dark theming and hash-based navigation  
**So that** my progress is saved locally across sessions and I can switch seamlessly between the portfolio and individual goal boards.

## Detailed Specifications & Acceptance Criteria
1. **Document & Layout Shell**:
   - Single-file HTML5 app titled `SMARTER Goal Command Center & Jira Kanban Portfolio` with `<html lang="en" class="dark">` (Dark mode active by default).
   - Sticky `.topbar` (`z-index: 40`, `backdrop-filter: blur(12px)`) and `.kpi-ribbon` above the main `.container` (`max-width: 1580px`).
   - Custom 6px scrollbars (`::-webkit-scrollbar`) and responsive breakpoints at `820px` (collapses `.modal-two-col` and `.goals-grid` to 1 column) and `640px` (collapses `.form-grid-2` and `.form-grid-3` to 1 column).
2. **Design Tokens & Theme Toggle**:
   - CSS variables in `:root` (Light) and `html.dark` (Dark) for backgrounds (`--bg-app`, `--bg-surface`, `--bg-elevated`, `--bg-card`, `--bg-input`), borders, text hierarchy, accent colors, status colors (`--status-backlog`, `--status-ready`, `--status-progress`, `--status-review`, `--status-done`, `--danger`), shadows, radii, and font stacks (`--font-sans`, `--font-mono`).
   - `initTheme()` reads `localStorage.getItem("smarter_goal_theme_v1")` (defaults to `"dark"`).
   - `toggleTheme()` toggles `.dark` on `<html>` and persists `"dark"` or `"light"` to `smarter_goal_theme_v1`.
3. **Portfolio Persistence & Seed Data**:
   - `loadPortfolio()` reads `localStorage.getItem("smarter_goal_portfolio_v1")`. If missing, invalid JSON, or `goals` is empty, it deep-clones `DEFAULT_PORTFOLIO` and saves it.
   - `DEFAULT_PORTFOLIO` contains **3 pre-seeded goals**:
     - `cloud-ai-engineer-8m`: *Professional Cloud & AI Platform Engineer* (`CAI`, `Cloud & AI Infrastructure`, `#6366f1`, `8 Months • 32 Weeks`, `2026-12-07` to `2027-07-31`, `Active`, 4 phases, 11 tickets: `CAI-101`–`CAI-104`, `CAI-201`–`CAI-203`, `CAI-301`–`CAI-302`, `CAI-401`–`CAI-402`, with `CAI-101` `Done` + evidence logged).
     - `dist-systems-3m`: *Distributed Systems & High-Throughput Storage Engine* (`SYS`, `Systems & Distributed Engineering`, `#0ea5e9`, `3 Months • 12 Weeks`, `2026-12-15` to `2027-03-15`, `Active`, 3 phases, 4 tickets `SYS-101` to `SYS-301`, with `SYS-101` `Done` + evidence logged).
     - `quant-exec-4m`: *Low-Latency Market Data & Algorithmic Risk Engine* (`QNT`, `Quantitative & Low-Latency Trading`, `#10b981`, `4 Months • 16 Weeks`, `2027-01-10` to `2027-05-10`, `Planning`, 3 phases, 3 tickets `QNT-101`, `QNT-201`, `QNT-301`).
4. **Hash Router (`handleRoute`)**:
   - Listens to `DOMContentLoaded` and `hashchange`.
   - `#tracker/<goalId>`: URL-decodes `<goalId>` (stripping query strings), finds the matching goal, sets `activeGoalId`, and renders `#view-tracker` (`renderTrackerShell(goal)`). Clicking a goal sets `activeTrackerTab = "kanban"` before navigating.
   - `#goals` (or any unrecognized/missing `goalId`): resets `activeGoalId = null`, normalizes URL via `history.replaceState(null, "", "#goals")`, and renders `#view-goals` (`renderGoalsShell()`).
5. **Global Feedback, Modals & Security**:
   - **Toast Banner (`#toast-banner`)**: Fixed bottom-right notification with green dot indicator, shown via `showToast(msg)` and auto-hidden after `2600ms`.
   - **Confirmation Modal (`#modal-confirm`)**: Replaces native `confirm()` with a title, message, `Cancel` button, and red `Confirm` button (`#confirm-yes-btn`).
   - **Modal Dismissal**: Clicking the `✕` button, clicking the backdrop outside `.modal-dialog` (`closeBackdrop`), or pressing `Escape` closes all 4 modals (`modal-create-goal`, `modal-create-ticket`, `modal-ticket-detail`, `modal-confirm`).
   - **XSS Sanitization**: All user/data strings rendered into HTML templates pass through `escapeHtml()` (escaping `&`, `<`, `>`, `"`).
