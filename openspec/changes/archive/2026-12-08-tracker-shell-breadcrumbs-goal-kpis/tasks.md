# Tasks

## 1. Tracker Shell & Breadcrumb Header (`renderTrackerShell`)

- [x] 1.1 Implement `renderTrackerShell(goal)` in `smarter_goal_command_center_jira_kanban_portfolio.html` to hide `#view-goals`, show `#view-tracker`, and render the left breadcrumb cluster (`← All Goals` calling `navigateToGoals()`, `/` separator, escaped `goal.prefix` pill, `goal.title` truncated at `max-width: 520px`, and `{timeframe} • Start: {startDate} • {category}` subtitle); verify by opening `#tracker/<goalId>` and confirming breadcrumb navigation and ellipsis truncation on long titles.
- [x] 1.2 Render the right header action cluster in `renderTrackerShell(goal)` with the `+ Create Ticket` primary button (`openCreateTicketModal()`) and Light/Dark theme toggle button (`toggleTheme()`); verify both buttons appear in the tracker topbar and trigger the ticket modal and theme switch respectively.
- [x] 1.3 Populate `#ticket-filter-phase` in `renderTrackerShell(goal)` with `All Phases / Epics` followed by deduplicated phases from `goal.phases` and `goal.tickets`; verify the dropdown lists each unique phase without duplicates when switching between goals.

## 2. Goal KPI Telemetry Ribbon (`renderGoalKPIs`)

- [x] 2.1 Implement `renderGoalKPIs(goal)` to render the four KPI chips (`GOAL COMPLETION` as `{pct}% ({done}/{total})` with `DONE` pill, `ACTIVE SPRINT WIP` as `{wip} Tickets` with `IN FLIGHT` pill, `TIME-BOXED SPRINT DAYS` as `{doneDays} / {totalDays} Days` with `{Math.round(doneDays * 3.5)} HRS` pill, and `VERIFIED EVIDENCE LOGS` as `{evCount} / {total}` with `PROOFS` pill) into `#kpi-strip-container`; verify calculations against both populated goals and a goal with zero tickets (`0% (0/0)`).
- [x] 2.2 Ensure `renderTrackerShell(goal)` and ticket mutation flows invoke `renderGoalKPIs(goal)`; verify KPI chips update immediately when tickets are created, moved, edited, or deleted.

## 3. Sub-View Tab Navigation (`switchTrackerTab`)

- [x] 3.1 Implement `switchTrackerTab(tabName)` and `#view-tracker` toolbar markup for the four tabs (`kanban`, `roadmap`, `telemetry`, `audit`), toggling `.active` on `#tab-*` and `.hidden` on `#subview-*` while delegating rendering to the selected sub-view; verify clicking each tab activates only its button and displays only its sub-view section.
- [x] 3.2 Toggle `#kanban-filter-bar` visibility in `switchTrackerTab(tabName)` so it is visible only when `tabName === "kanban"` and hidden on `roadmap`, `telemetry`, and `audit`; verify the search/phase/priority filter bar disappears on non-Kanban tabs and reappears when returning to `Kanban Board`.
