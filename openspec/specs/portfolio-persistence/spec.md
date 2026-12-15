# portfolio-persistence Specification

## Purpose

Defines client-side persistence of the engineering goal portfolio in browser `localStorage` and deterministic fallback seeding when stored data is absent, corrupted, or empty.

## Requirements

### Requirement: Portfolio loading from LocalStorage
On application startup, the system SHALL read the portfolio JSON from `localStorage` key `smarter_goal_portfolio_v1` and use it when it parses into an object with a non-empty `goals` array.

#### Scenario: Valid portfolio exists in LocalStorage
- **WHEN** `smarter_goal_portfolio_v1` contains valid JSON with at least one goal in `goals`
- **THEN** the application loads the stored portfolio without overwriting it with seed data

### Requirement: Fallback seeding on missing, invalid, or empty portfolio
When `smarter_goal_portfolio_v1` is missing, fails JSON parsing, or has an empty or non-array `goals` field, the system SHALL deep-clone the built-in default portfolio and immediately persist it to `smarter_goal_portfolio_v1`.

#### Scenario: Missing portfolio key in LocalStorage
- **WHEN** `smarter_goal_portfolio_v1` is absent on startup
- **THEN** the application loads a deep clone of the default portfolio and saves it to `smarter_goal_portfolio_v1`

#### Scenario: Corrupted JSON in LocalStorage
- **WHEN** `smarter_goal_portfolio_v1` contains malformed JSON on startup
- **THEN** the application recovers without crashing, loads a deep clone of the default portfolio, and overwrites `smarter_goal_portfolio_v1`

#### Scenario: Empty goals array in LocalStorage
- **WHEN** `smarter_goal_portfolio_v1` contains `{"goals": []}` on startup
- **THEN** the application loads a deep clone of the default portfolio and saves it to `smarter_goal_portfolio_v1`

### Requirement: Pre-seeded default portfolio of three engineering goals
The built-in default portfolio SHALL contain three pre-seeded engineering goals: `cloud-ai-engineer-8m` (CAI, `Active`, 4 phases, 11 tickets with `CAI-101` `Done` + evidence), `dist-systems-3m` (SYS, `Active`, 3 phases, 4 tickets with `SYS-101` `Done` + evidence), and `quant-exec-4m` (QNT, `Planning`, 3 phases, 3 tickets).

#### Scenario: Inspecting seeded portfolio goals on first launch
- **WHEN** the application initializes from the default portfolio
- **THEN** the portfolio contains:
  - `cloud-ai-engineer-8m`: *Professional Cloud & AI Platform Engineer* (`CAI`, `Cloud & AI Infrastructure`, `#6366f1`, `8 Months • 32 Weeks`, `2026-12-07` to `2027-07-31`, `Active`, 4 phases, 11 tickets `CAI-101`–`CAI-104`, `CAI-201`–`CAI-203`, `CAI-301`–`CAI-302`, `CAI-401`–`CAI-402`, `CAI-101` `Done` with evidence)
  - `dist-systems-3m`: *Distributed Systems & High-Throughput Storage Engine* (`SYS`, `Systems & Distributed Engineering`, `#0ea5e9`, `3 Months • 12 Weeks`, `2026-12-15` to `2027-03-15`, `Active`, 3 phases, 4 tickets `SYS-101`–`SYS-301`, `SYS-101` `Done` with evidence)
  - `quant-exec-4m`: *Low-Latency Market Data & Algorithmic Risk Engine* (`QNT`, `Quantitative & Low-Latency Trading`, `#10b981`, `4 Months • 16 Weeks`, `2027-01-10` to `2027-05-10`, `Planning`, 3 phases, 3 tickets `QNT-101`, `QNT-201`, `QNT-301`)
