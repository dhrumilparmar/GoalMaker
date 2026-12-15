# Design

## Context

`smarter_goal_command_center_jira_kanban_portfolio.html` is a single-file, zero-dependency HTML5/CSS3/vanilla-JS browser application. See [proposal.md](proposal.md) for motivation and the `specs/` directory for normative requirements. All state resides in browser `localStorage` and in-memory JS objects, with view switching handled via DOM class toggling (`#view-goals` / `#view-tracker`).

## Goals / Non-Goals

**Goals:**
- Provide a self-contained, offline-capable application shell with zero build tools or external CDN dependencies.
- Guarantee deterministic initialization order on `DOMContentLoaded`: theme initialization (`initTheme`) -> portfolio load/seed (`loadPortfolio`) -> initial route resolution (`handleRoute`).
- Keep all CSS theming driven by semantic custom properties (`:root` and `html.dark`) so light/dark switching requires only toggling `.dark` on `document.documentElement`.
- Ensure safe, non-blocking UX for confirmations (`#modal-confirm`), transient feedback (`#toast-banner`), modal dismissal, and XSS-safe template interpolation (`escapeHtml`).

**Non-Goals:**
- Server-side persistence, multi-user sync, or authentication.
- External CSS frameworks, JS routers, or templating libraries.
- Implementing or modifying downstream portfolio dashboard, Kanban board, ticket detail, or telemetry features (covered by US-2 through US-8).

## Decisions

1. **Single-file architecture with CSS custom properties (`:root` / `html.dark`)**
   - *Choice*: Embed all styles in `<style>` using CSS variables on `:root` (light) and `html.dark` (dark), with `<html lang="en" class="dark">` as the static default.
   - *Rationale*: Zero-latency theme switching via `classList.toggle("dark")`, no flash of unstyled content, and effortless portability as a single HTML file.
   - *Alternative considered*: `prefers-color-scheme` media query only — rejected because users need an explicit manual toggle persisted in `smarter_goal_theme_v1`.

2. **Deep-clone fallback seeding in `loadPortfolio()`**
   - *Choice*: Parse `localStorage.getItem("smarter_goal_portfolio_v1")`; if missing, invalid JSON, or `goals` is empty/non-array, deep-clone `DEFAULT_PORTFOLIO` via `JSON.parse(JSON.stringify(DEFAULT_PORTFOLIO))` and immediately call `savePortfolio()`.
   - *Rationale*: Prevents in-memory mutations from corrupting the `DEFAULT_PORTFOLIO` constant and ensures `confirmResetAll()` can always restore clean defaults.
   - *Alternative considered*: `structuredClone` — `JSON.parse(JSON.stringify(...))` is universally supported for JSON-serializable seed data and matches `localStorage` serialization semantics.

3. **Hash-based routing (`#goals` / `#tracker/<goalId>`) with `history.replaceState` normalization**
   - *Choice*: Listen to `hashchange` and `DOMContentLoaded` in `handleRoute()`, decode and strip query strings from `<goalId>`, and normalize unrecognized/missing routes to `#goals` using `history.replaceState(null, "", "#goals")`.
   - *Rationale*: Works cleanly over `file://` URLs as well as static HTTP servers without requiring server-side rewrite rules, and `replaceState` avoids polluting browser history on fallback redirects.
   - *Alternative considered*: Path-based `history.pushState` routing — rejected because it breaks when opening the HTML file directly via `file://`.

4. **HTML escaping via `escapeHtml()` + `textContent` for plain-text targets**
   - *Choice*: Use `escapeHtml()` (`&`, `<`, `>`, `"`) for all dynamic values interpolated into template-literal `innerHTML`, and `.textContent` for `#toast-text`, `#confirm-title`, and `#confirm-message`.
   - *Rationale*: Prevents stored XSS from user-entered goal/ticket data or imported JSON without external sanitization libraries.

## Risks / Trade-offs

- **LocalStorage quota / private browsing restrictions** → `savePortfolio()` wraps `localStorage.setItem` in `try/catch` and logs a warning so the app continues operating in memory if storage is unavailable.
- **Unescaped single quotes in inline `onclick` attributes** → `escapeHtml()` escapes `&`, `<`, `>`, `"`; IDs/prefixes used in inline handlers should avoid raw single quotes or use `encodeURIComponent` where appropriate.
- **Single-file size growth** → Keeping shell, router, and utility primitives cleanly sectioned in `smarter_goal_command_center_jira_kanban_portfolio.html` preserves maintainability across US-1 through US-8.
