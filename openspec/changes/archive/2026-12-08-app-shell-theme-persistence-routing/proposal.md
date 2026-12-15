# Proposal

## Why

Users managing multi-month engineering goals in the standalone `SMARTER Goal Command Center & Jira Kanban Portfolio` browser application need a reliable, self-contained application shell with persistent local storage, light/dark theming, hash-based navigation, and safe global UI feedback. Formalizing User Story 1 as an OpenSpec specification establishes the behavioral contract and acceptance criteria for the core shell, persistence, routing, and security primitives that all portfolio and tracker views depend on.

## What Changes

- Specify the standalone HTML5 document and responsive layout shell (sticky `.topbar`, `.kpi-ribbon`, `.container`, custom scrollbars, and `820px`/`640px` breakpoints) along with CSS design tokens and `localStorage`-backed light/dark theme toggling (`smarter_goal_theme_v1`).
- Specify `localStorage` portfolio persistence (`smarter_goal_portfolio_v1`) including fallback seeding from `DEFAULT_PORTFOLIO` (3 pre-seeded goals: `cloud-ai-engineer-8m`, `dist-systems-3m`, `quant-exec-4m`) when stored data is missing, invalid JSON, or empty.
- Specify hash-based client-side routing (`#goals` and `#tracker/<goalId>`) with URL decoding, query-string stripping, fallback normalization via `history.replaceState`, and view switching between `#view-goals` and `#view-tracker`.
- Specify global UI feedback and security controls: `#toast-banner` auto-dismissal (`2600ms`), `#modal-confirm` custom confirmation dialog, unified modal dismissal (`✕`, backdrop click, `Escape`) across all 4 modals, and `escapeHtml()` XSS sanitization.

## Capabilities

### New Capabilities
- `app-shell-and-theme`: Standalone HTML5 layout shell, responsive grid breakpoints, CSS design tokens for light and dark modes, and persistent theme toggling.
- `portfolio-persistence`: LocalStorage-backed portfolio state loading/saving with automatic fallback to pre-seeded default engineering goals.
- `hash-routing`: Client-side hash router managing navigation between the portfolio dashboard (`#goals`) and individual goal trackers (`#tracker/<goalId>`).
- `global-ui-feedback-and-security`: Toast notification banner, custom confirmation modal, consistent modal dismissal behavior, and HTML escaping for XSS prevention.

### Modified Capabilities
<!-- None: no existing specs in openspec/specs/. -->

## Impact

- **Target File**: `smarter_goal_command_center_jira_kanban_portfolio.html` (CSS design tokens/layout rules, HTML shell & modals, and core JavaScript bootstrap, persistence, routing, and utility functions).
- **Downstream User Stories**: US-2 through US-8 depend on these shell, persistence, routing, modal, toast, and sanitization primitives.
