# US-6: Create SMARTER Micro-Milestone Modal (`#modal-create-ticket`)

**Workstream:** Goal-Specific Jira Kanban Tracker (`#tracker/<goalId>`)  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user planning new work within a goal  
**I want** to create a structured SMARTER ticket with subtasks and KPIs  
**So that** every milestone is time-boxed, measurable, and tied to a verification gate.

## Detailed Specifications & Acceptance Criteria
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
