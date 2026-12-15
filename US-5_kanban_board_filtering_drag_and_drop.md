# US-5: 5-Column Jira Kanban Board with Filtering & Drag-and-Drop

**Workstream:** Goal-Specific Jira Kanban Tracker (`#tracker/<goalId>`)  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user executing milestones on the Kanban board  
**I want** to filter tickets and drag-and-drop them across 5 workflow columns  
**So that** I can manage sprint WIP and update milestone statuses effortlessly.

## Detailed Specifications & Acceptance Criteria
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
