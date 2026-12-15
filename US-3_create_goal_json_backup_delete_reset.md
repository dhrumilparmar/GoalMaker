# US-3: Portfolio Backup, Restore, Reset & Goal Creation/Deletion

**Workstream:** Master Goals Portfolio Dashboard (`#goals`)  
**Source File:** `smarter_goal_command_center_jira_kanban_portfolio.html`

## User Story
**As a** user managing my portfolio data  
**I want** to create new goals via a wizard, delete goals, reset to defaults, and export/import JSON backups  
**So that** I can customize my roadmap and safely back up or restore my workspace.

## Detailed Specifications & Acceptance Criteria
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
