# US-7: Ticket Detail Inspector, Subtasks Checklist, Evidence Log & Deletion (`#modal-ticket-detail`)

**Workstream:** Goal-Specific Jira Kanban Tracker (`#tracker/<goalId>`)  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user inspecting or verifying a milestone  
**I want** to view its full 7-pillar SMARTER spec, check off subtasks, log empirical evidence, change status, or delete the ticket  
**So that** I maintain strict engineering proof before marking any ticket `Done`.

## Detailed Specifications & Acceptance Criteria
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
