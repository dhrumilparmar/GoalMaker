# goal-creation-wizard Specification

## Purpose

Defines the Create New Goal wizard modal (`#modal-create-goal`), including required inputs, phase parsing, starter milestone seeding, goal persistence, and post-creation navigation.

## Requirements

### Requirement: Create New Goal modal inputs and defaults
The Create New Goal modal (`#modal-create-goal`) SHALL collect `Goal Title *` (`#cg-title`), `Category / Track *` (`#cg-category`), `Timeframe Label *` (`#cg-timeframe`), `Start Date *` (`#cg-start`, default `2026-12-07`), `Ticket Key Prefix *` (`#cg-prefix`, `maxlength="6"`, uppercased, fallback `"GOL"`), `Target Role / Measurable Outcome *` (`#cg-outcome`), `Emotion / Intrinsic Driver *` (`#cg-emotion`), `Phase Names` (`#cg-phases`), and `Starter Milestone Seed` (`#cg-seed`).

#### Scenario: Opening the Create New Goal modal
- **WHEN** the user activates the `+ Create New Goal` action
- **THEN** `#modal-create-goal` opens with `#cg-start` defaulted to `2026-12-07`, `#cg-phases` defaulted to `"Phase 1: Foundations, Phase 2: Core Build, Phase 3: Scale & Benchmark"`, and `#cg-seed` defaulted to `"starter3"`

#### Scenario: Category options available in the wizard
- **WHEN** the user opens `#cg-category`
- **THEN** the options include `Cloud & AI Infrastructure`, `Systems & Distributed Engineering`, `Quantitative & Low-Latency Trading`, `Security & Platform Architecture`, and `Product & Full-Stack Engineering`

### Requirement: Phase parsing and default fallback
On submission, the wizard SHALL split `#cg-phases` by commas, trim whitespace, discard empty segments, and fall back to three default phase names (`"Phase 1: Core Foundations"`, `"Phase 2: Production Build"`, `"Phase 3: Scale & Benchmark"`) if no non-empty phase remains.

#### Scenario: Submitting with empty phase names
- **WHEN** the user clears `#cg-phases` and submits a valid goal form
- **THEN** the created goal is assigned the three default phase names

### Requirement: Starter milestone seeding modes
When `#cg-seed` is `"starter3"`, the wizard SHALL auto-generate up to 3 SMARTER starter tickets (one per first 3 phases): ticket 1 set to `Ready`, `Critical`, `3` days, `5` points; tickets 2 and 3 set to `Backlog`, `High`, `4`–`5` days, `8` points. When `#cg-seed` is `"empty"`, it SHALL generate `0` tickets.

#### Scenario: Creating a goal with 3 starter milestones
- **WHEN** the user submits the wizard with prefix `"RST"`, 3 phases, and `#cg-seed` set to `"starter3"`
- **THEN** the created goal contains 3 starter tickets (`RST-101` in `Ready`/`Critical`/3d/5pts, `RST-201` in `Backlog`/`High`/4d/8pts, and `RST-301` in `Backlog`/`High`/5d/8pts) each populated with SMARTER fields and 2 unchecked subtasks

#### Scenario: Creating a goal with an empty Kanban board
- **WHEN** the user submits the wizard with `#cg-seed` set to `"empty"`
- **THEN** the created goal is initialized with an empty `tickets` array

### Requirement: Goal creation submission, persistence, and navigation
On submission, the wizard SHALL assign `accentColor` cycling through `["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"]`, generate a slug `id` with a 4-digit timestamp suffix, set `status` to `"Active"`, prepend the goal to `portfolio.goals`, persist to `localStorage`, close and reset the form, show a confirmation toast, and navigate to `#tracker/<goalId>`.

#### Scenario: Successful goal creation
- **WHEN** the user submits a valid Create New Goal form
- **THEN** the new goal is prepended to the portfolio, saved to `localStorage`, the modal closes and resets, a toast announces the created goal, and the view navigates to `#tracker/<goalId>`
