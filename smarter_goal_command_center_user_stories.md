# User Stories: SMARTER Goal Command Center & Jira Kanban Portfolio

**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`  
**Document Purpose:** Detailed, bifurcated user stories covering every UI component, data model, calculation, interaction, validation, and persistence behavior in the application.

---

## Workstream 1: Core Shell, Persistence, Routing & Design System

### US-1: Application Shell, Theme System, LocalStorage Persistence & Hash Routing
**As a** user managing multiple engineering goals in a standalone browser app  
**I want** the application to load a persistent portfolio with light/dark theming and hash-based navigation  
**So that** my progress is saved locally across sessions and I can switch seamlessly between the portfolio and individual goal boards.

#### Detailed Specifications & Acceptance Criteria:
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

---

## Workstream 2: Master Goals Portfolio Dashboard (`#goals`)

### US-2: Portfolio KPI Ribbon, Search, Filtering, Sorting & Goal Cards
**As a** user viewing the Master Goals Portfolio (`#goals`)  
**I want** to see aggregate telemetry, filter/sort my goals, and inspect each goal's progress at a glance  
**So that** I can prioritize active tracks and launch any goal's dedicated Kanban board.

#### Detailed Specifications & Acceptance Criteria:
1. **Dynamic Topbar (`renderGoalsShell`)**:
   - **Left**: Gradient `.brand-logo` (stacked layers SVG), `SMARTER OS` pill, heading `Goal Command Center & Jira Kanban Portfolio`, and helper subtitle.
   - **Right**: `+ Create New Goal` primary button, Light/Dark theme toggle icon button, and Reset Portfolio icon button.
2. **Portfolio KPI Telemetry Strip (`renderPortfolioKPIs`)**:
   - Displays 4 `.kpi-chip` cards calculated across all goals and tickets:
     - **PORTFOLIO GOALS**: `{totalGoals} Tracked` (`ACTIVE` pill).
     - **OVERALL MILESTONE COMPLETION**: `{pct}% ({done}/{total})` (`VERIFIED` pill).
     - **ACTIVE IN-PROGRESS WIP**: `{wipCount} Tickets` counting tickets with status `"In Progress"` or `"In Review"` (`SPRINT` pill).
     - **EMPIRICAL EVIDENCE LOGGED**: `{evidenceCount} Artifacts` counting tickets with a non-empty `evidence.url`, `evidence.metric`, or `evidence.notes` (`PROOFS` pill).
3. **Toolbar Controls**:
   - **Search (`#goal-search`)**: Live `oninput` case-insensitive substring match across `title`, `category`, `outcome`, `timeframe`, and `prefix`.
   - **Status Filter (`#goal-filter-status`)**: `ALL` (*All Goal Statuses*), `Active` (*Active Sprints*), `Planning` (*Planning / Queued*), `Completed` (*Completed (100%)*). Note: A goal's `_computedStatus` automatically becomes `"Completed"` when `pct === 100 && tickets.length > 0`; otherwise it uses `goal.status || "Active"`.
   - **Sort (`#goal-sort`)**: `default` (*Priority Order* / array order), `progress-desc` (*Highest Completion %*), `progress-asc` (*Lowest Completion %*), `tickets-desc` (*Most Milestones*).
4. **Goal Cards Grid (`#goals-grid`)**:
   - **Empty State**: When 0 goals match filters, renders a centered panel `"No Matching Goals Found"` with a `+ Create New Goal` button.
   - **Card Anatomy** (entire card is clickable to open `#tracker/<goalId>`):
     - 4px top `.goal-card-accent` bar using `goal.accentColor` (fallback `#6366f1`).
     - Top pills: `category`, `timeframe`, and `_computedStatus` (`pill-success` for Completed, `pill-accent` for Active, `pill-warn` for Planning).
     - Goal `title`, 2-line clamped `outcome`, and italicized `emotion` quote box with left accent border.
     - **Segmented Pipeline Distribution Bar**: Proportional colored segments for `Done` (green), `In Review` (purple), `In Progress` (amber), `Ready` (blue), and `Backlog` (gray), with a hover `title` showing exact counts and header `{pct}% ({cDone}/{tks.length})`.
     - **Next Up Box**: Displays the first ticket in `"In Progress"`, else `"Ready"`, else any non-`"Done"` ticket (showing `Next Up ({status})` + `{id}: {title}`), or `"All Milestones Completed"` / `"100% of SMARTER milestones verified!"`. Also shows `{evCount} Evidence Logs`.
     - **Action Footer** (`onclick="event.stopPropagation()"`):
       - Export Single Goal JSON icon button (`exportSingleGoalJSON(id)`).
       - Delete Goal icon button (`confirmDeleteGoal(id)`).
       - `Open Jira Kanban →` primary button.

---

### US-3: Portfolio Backup, Restore, Reset & Goal Creation/Deletion
**As a** user managing my portfolio data  
**I want** to create new goals via a wizard, delete goals, reset to defaults, and export/import JSON backups  
**So that** I can customize my roadmap and safely back up or restore my workspace.

#### Detailed Specifications & Acceptance Criteria:
1. **Create New Goal Wizard (`#modal-create-goal`, `handleCreateGoal`)**:
   - **Fields**:
     - `Goal Title *` (`#cg-title`, text, required)
     - `Category / Track *` (`#cg-category`, select: *Cloud & AI Infrastructure*, *Systems & Distributed Engineering*, *Quantitative & Low-Latency Trading*, *Security & Platform Architecture*, *Product & Full-Stack Engineering*)
     - `Timeframe Label *` (`#cg-timeframe`, text, required)
     - `Start Date *` (`#cg-start`, date, required, default `2026-12-07`)
     - `Ticket Key Prefix *` (`#cg-prefix`, text, required, `maxlength="6"`, uppercased, fallback `"GOL"`)
     - `Target Role / Measurable Outcome *` (`#cg-outcome`, text, required)
     - `Emotion / Intrinsic Driver *` (`#cg-emotion`, text, required)
     - `Phase Names (Comma-separated)` (`#cg-phases`, default `"Phase 1: Foundations, Phase 2: Core Build, Phase 3: Scale & Benchmark"`; falls back to 3 default phases if empty)
     - `Starter Milestone Seed` (`#cg-seed`: `"starter3"` auto-generates 3 SMARTER starter tickets—one for each of the first 3 phases, with the 1st ticket set to `Ready`/`Critical`/3d/5pts and the 2nd/3rd set to `Backlog`/`High`/4d–5d/8pts; or `"empty"` for 0 tickets).
   - **Submission**: Assigns `accentColor` cycling through `["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"]`, generates slug `id` + 4-digit timestamp suffix, sets `status: "Active"`, prepends to `portfolio.goals`, saves to `localStorage`, closes/resets form, shows toast, and navigates directly to `#tracker/<goalId>`.
2. **Export JSON**:
   - **Full Workspace (`exportWorkspaceJSON`)**: Downloads `smarter-goal-portfolio-YYYY-MM-DD.json` containing the entire `portfolio` object.
   - **Single Goal (`exportSingleGoalJSON`)**: Downloads `smarter-goal-{goal.id}.json` containing that single goal object.
3. **Import JSON (`importWorkspaceJSON`)**:
   - Reads `.json` file via `FileReader`.
   - Supports **two schemas**:
     - Full portfolio (`Array.isArray(data.goals)`): replaces `portfolio`.
     - Single goal (`data.id && Array.isArray(data.tickets)`): updates existing goal if `id` matches, otherwise prepends to `portfolio.goals`.
   - Invalid schemas or parse errors show toast `"Invalid JSON format"`. Resets `<input type="file">` value after processing.
4. **Delete Goal (`confirmDeleteGoal`) & Reset All (`confirmResetAll`)**:
   - `confirmDeleteGoal`: Opens `#modal-confirm` warning of permanent removal of the goal and its ticket count; on confirm, filters goal out, saves, re-renders KPIs/grid, and shows toast.
   - `confirmResetAll`: Opens `#modal-confirm` to restore `DEFAULT_PORTFOLIO` (3 pre-built goals), resetting all statuses and logs.

---

## Workstream 3: Goal-Specific Jira Kanban Tracker (`#tracker/<goalId>`)

### US-4: Tracker Shell, Breadcrumb Header, Goal KPIs & Sub-View Navigation
**As a** user inside a specific goal's tracker  
**I want** a contextual header, goal-level KPI metrics, and sub-navigation tabs  
**So that** I can track time-boxed progress and switch between Board, Roadmap, Telemetry, and Audit views.

#### Detailed Specifications & Acceptance Criteria:
1. **Tracker Topbar (`renderTrackerShell`)**:
   - **Left**: `← All Goals` button (`navigateToGoals()`), `/`, Goal `prefix` mono pill, truncated `title` (`max-width: 520px`), and subtitle `{timeframe} • Start: {startDate} • {category}`.
   - **Right**: `+ Create Ticket` primary button (`openCreateTicketModal()`) and Light/Dark theme toggle button.
2. **Goal KPI Ribbon (`renderGoalKPIs`)**:
   - **GOAL COMPLETION**: `{pct}% ({done}/{tks.length})` (`DONE` pill).
   - **ACTIVE SPRINT WIP**: `{wip.length} Tickets` (`In Progress` + `In Review`, `IN FLIGHT` pill).
   - **TIME-BOXED SPRINT DAYS**: `{doneDays} / {totalDays} Days` (`{Math.round(doneDays * 3.5)} HRS` pill).
   - **VERIFIED EVIDENCE LOGS**: `{evCount} / {tks.length}` (`PROOFS` pill).
3. **Sub-Navigation Tabs (`switchTrackerTab`)**:
   - 4 tabs: `Kanban Board` (`kanban`), `Timeline Roadmap` (`roadmap`), `Evidence & Telemetry` (`telemetry`), `Weekly SMARTER Audit` (`audit`).
   - `#kanban-filter-bar` is automatically hidden on all tabs except `kanban`.

---

### US-5: 5-Column Jira Kanban Board with Filtering & Drag-and-Drop
**As a** user executing milestones on the Kanban board  
**I want** to filter tickets and drag-and-drop them across 5 workflow columns  
**So that** I can manage sprint WIP and update milestone statuses effortlessly.

#### Detailed Specifications & Acceptance Criteria:
1. **5 Workflow Columns**:
   - `Backlog` (*Backlog*), `Ready` (*Ready for Sprint*), `In Progress` (*In Progress*), `In Review` (*Evidence Review*), `Done` (*Done (Verified)*).
   - Each column header displays a colored status dot and live filtered ticket count (`#col-count-<status>`).
   - Empty columns display a dashed `"Drop ticket here"` placeholder.
2. **Kanban Filter Bar (`#kanban-filter-bar`)**:
   - **Search (`#ticket-search`)**: Live `oninput` match across `id`, `title`, `smarter.specific`, `smarter.measurable`, and `phase`.
   - **Phase/Epic Filter (`#ticket-filter-phase`)**: Dynamically populated with `ALL` plus deduplicated phases from `goal.phases` and existing `goal.tickets`.
   - **Priority Filter (`#ticket-filter-priority`)**: `ALL`, `Critical` (P0), `High` (P1), `Medium` (P2).
3. **Ticket Card Anatomy**:
   - `draggable="true"`, clicking opens `openTicketDetail(t.id)`.
   - Top row: Phase pill (truncated at `165px`) and `{days}d` mono pill.
   - Body: `title` and 2-line clamped `KPI:` box displaying `smarter.measurable`.
   - Footer: Priority triangle (`▲` in `--danger` for Critical, `--status-progress` for High, `--status-ready` for Medium), Ticket `id`, `✓ Proof` green indicator (if evidence exists), subtask ratio (`{doneSubs}/{subs.length}` if subtasks exist), and story points pill (`{points}p`).
4. **HTML5 Drag-and-Drop**:
   - `onDragStart`: Stores `draggedTicketId`, adds `.dragging` class, sets `effectAllowed = "move"`.
   - `onDragOver` / `onDragLeave`: Highlights target `.kanban-col` with `.drag-over`.
   - `onDrop`: Updates `ticket.status`, saves to `localStorage`, re-renders Goal KPIs and Kanban Board, and triggers toast `Moved {ticket.id} → {newStatus}`.

---

### US-6: Create SMARTER Micro-Milestone Modal (`#modal-create-ticket`)
**As a** user planning new work within a goal  
**I want** to create a structured SMARTER ticket with subtasks and KPIs  
**So that** every milestone is time-boxed, measurable, and tied to a verification gate.

#### Detailed Specifications & Acceptance Criteria:
1. **Modal Initialization (`openCreateTicketModal`)**:
   - Sets badge `#ct-goal-badge` to `{goal.prefix} • NEW MILESTONE`.
   - Auto-suggests `#ct-id` as `{goal.prefix}-{(goal.tickets.length || 0) + 101}`.
   - Populates `#ct-phase` `<select>` with all deduplicated phases of the active goal.
2. **Form Fields & Defaults (`handleCreateTicket`)**:
   - `Ticket ID *` (`#ct-id`, required, uppercased), `Phase / Epic *` (`#ct-phase`, required), `Priority` (`#ct-priority`: `Critical`/`High`/`Medium`).
   - `Milestone Summary Title *` (`#ct-title`, required).
   - `Duration (Days) *` (`#ct-days`, number `1–21`, default `3`), `Story Points *` (`#ct-points`, number `1–21`, default `5`), `Timeline Label` (`#ct-timeline`, default `"Sprint Current"`, fallback `"Current Sprint"`).
   - **SMARTER Pillars**:
     - `S — Specific Deliverable *` (`#ct-specific`, textarea, required)
     - `M — Measurable KPIs *` (`#ct-measurable`, textarea, required)
     - `A — Achievable Daily Plan` (`#ct-achievable`, optional; defaults to `{days} days × 3.5 hrs/day focused execution.`)
     - `R — Relevant Production Value` (`#ct-relevant`, optional; defaults to `Directly advances {goal.title}.`)
     - `T — Time-bound` (auto-generated as `Completed within {days} days.`)
     - `E — Emotion / Confidence Anchor *` (`#ct-emotion`, required)
     - `R — Reviewed (Verification Proof) *` (`#ct-reviewed`, required)
   - `Industry Benchmark Fact / Rationale` (`#ct-fact`, optional fallback text).
   - `Subtasks (One per line)` (`#ct-subtasks`, textarea; if empty, seeds 2 default subtasks).
3. **Submission**:
   - Creates ticket with `status: "Ready"` and empty `evidence: { url: "", metric: "", notes: "" }`.
   - Prepends to `goal.tickets`, saves, closes/resets modal, re-renders Goal KPIs and Kanban Board, and shows toast `Added {ticket.id} to {goal.title}`.

---

### US-7: Ticket Detail Inspector, Subtasks Checklist, Evidence Log & Deletion (`#modal-ticket-detail`)
**As a** user inspecting or verifying a milestone  
**I want** to view its full 7-pillar SMARTER spec, check off subtasks, log empirical evidence, change status, or delete the ticket  
**So that** I maintain strict engineering proof before marking any ticket `Done`.

#### Detailed Specifications & Acceptance Criteria:
1. **Modal Header**:
   - Displays Ticket `id` pill, `phase` pill, `{days} Days • {points} pts` pill.
   - Inline Status `<select>` (`#td-status-select`) with all 5 statuses; changing it (`handleModalStatusChange`) immediately saves, updates Goal KPIs & Kanban Board, and shows toast.
   - Delete Ticket icon button (`deleteActiveTicket` → `#modal-confirm` → removes ticket, closes modal, re-renders, shows toast).
   - Close `✕` button.
2. **Header Callout & Left Column (7-Pillar SMARTER Grid)**:
   - Displays `title` (`h2`) and highlighted `Production Fact & Industry Benchmark` box (`#td-fact`).
   - `.smarter-grid` renders 7 `.smarter-card` items with letter badges (`S`, `M`, `A`, `R`, `T`, `E`, `R`) and labels (`Specific`, `Measurable`, `Achievable`, `Relevant`, `Time-bound`, `Emotion`, `Reviewed (Proof Gate)`).
3. **Right Column — Execution Subtasks**:
   - Live counter `#td-subtask-counter` (`{done}/{total}`).
   - Interactive checkboxes (`toggleDetailSubtask`) that persist immediately, apply `line-through` styling, and update the Kanban card counter.
   - Inline `#td-new-subtask` input + `+ Add` button (supports `Enter` key) to append new subtasks (`addSubtaskToActiveTicket`).
4. **Right Column — Empirical Evidence & Proof Log ("Gate for Done")**:
   - `Repository / PR / Artifact URL` (`#td-ev-url`, `type="url"`).
   - `Measured KPI / Benchmark Output` (`#td-ev-metric`).
   - `CLI Output / Architecture Notes` (`#td-ev-notes`, textarea).
   - `Save Evidence Artifact` button (`saveActiveTicketEvidence`) saves values, updates Goal KPIs (`VERIFIED EVIDENCE LOGS`) and Kanban card `✓ Proof` badge, and shows toast `Evidence saved for {ticket.id}`.

---

## Workstream 4: Tracker Sub-Views — Roadmap, Telemetry & Weekly Audit

### US-8: Timeline Roadmap, Evidence & Telemetry Vault, and Weekly SMARTER Audit
**As a** user reviewing execution across phases and weeks  
**I want** dedicated Roadmap, Telemetry/Evidence, and Weekly Audit views for the active goal  
**So that** I can track phase-level completion, review all logged proofs, and enforce a weekly review ritual.

#### Detailed Specifications & Acceptance Criteria:
1. **Timeline Roadmap (`#subview-roadmap`, `renderTrackerRoadmap`)**:
   - Displays goal `timeframe` pill, `{title} — Master Execution Roadmap`, and `outcome`.
   - Renders each phase as a `.phase-block` timeline node (vertical accent border + circular dot) showing `{days} Sprint Days` and `{done}/{pTickets.length} Done` pills.
   - Inside each phase, renders a grid of clickable ticket cards showing `{id} • {timeline}`, status pill, `title`, `Measurable:` text, and `Time-bound: {days} Days • Inspect SMARTER →`. Clicking any card opens `#modal-ticket-detail`.
2. **Evidence & Telemetry (`#subview-telemetry`, `renderTrackerTelemetry`)**:
   - **Epic Telemetry**: Grid of per-phase cards showing `{pDone}/{pTks.length} ({pct}%)` and a green progress bar.
   - **Evidence Vault**: Lists all tickets with logged evidence (`url`, `metric`, or `notes`). Shows an empty-state dashed box if 0 artifacts exist; otherwise renders clickable cards showing `id`, `title`, `status`, `Measured KPI`, `url`, and `notes` (clicking opens `#modal-ticket-detail`).
3. **Weekly SMARTER Audit (`#subview-audit`, `renderTrackerAudit`)**:
   - Header: `Weekly SMARTER Sprint Audit Protocol` with `{checkedCount}/6 Verified` badge and `Reset Checklist` button (`resetGoalAudit`).
   - Renders the 6 predefined `WEEKLY_AUDIT_CHECKLIST` items (`w-1` through `w-6`) as interactive checkboxes with `line-through` styling when checked.
   - State is persisted per-goal in `goal.auditChecks` in `localStorage`.

---

## Work Bifurcation Summary

| Workstream / Owner | Assigned User Stories | Scope |
|---|---|---|
| **Core & Portfolio** | **US-1, US-2, US-3** | App shell, theme, `localStorage`, hash router, modals/toasts, portfolio KPIs, search/filter/sort, goal cards, Create Goal wizard, JSON export/import, delete/reset |
| **Kanban & Ticket Lifecycle** | **US-4, US-5, US-6, US-7** | Tracker shell, breadcrumbs, goal KPIs, 5-column Kanban board, filters, HTML5 drag-and-drop, Create Ticket modal, Ticket Detail inspector, subtasks, evidence log |
| **Analytics & Governance** | **US-8** | Timeline Roadmap, Evidence & Telemetry Vault, Weekly SMARTER Audit |
