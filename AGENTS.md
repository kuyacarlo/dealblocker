# AGENTS.md — DealBlocker Radar (project 3 of 3)

Forge app: **Precedent radar for stalled cross-team approvals on JSM** — surfaces similar resolved tickets/policy pages, Rovo agent drafts approval briefs, MCP tool for deal-desk queries.
Category: **Apps for Business Teams**. Third entry — activates last.

## Read order

1. `/docs/CONSTRAINTS.md` (shared root) — guardrails, kill criteria, HITL
2. `docs/CONSTRAINTS.md` — project limits
3. `docs/ROADMAP.md` — tiers
4. `docs/PRD.md` — problem, scope, demo path

## Shared resources

- `docs/REQUIREMENTS.md`, `docs/FORGE-VERIFY.md`, `docs/ENVIRONMENT.md`, `docs/DEMO-PIPELINE.md` (repo root `docs/`)
- Sibling projects: `projects/decisionguard/`, `projects/compliancechain/` — reuse their Forge patterns, don't share code

## Project rules

- Max 3 features; "similar precedent" is advisory, never claimed identical.
- pnpm only; PATH prefix for Forge commands per `docs/ENVIRONMENT.md`.
- HITL items flagged to human.

## Workflow

Use **poteto-mode** (`/home/kaoru/.agents/skills/poteto-mode/SKILL.md`) for build work. Goat workflows in monorepo-root `references/winning-hackathon-manual.md`: docs are shared memory, QA > dev.

## Handoff state (2026-12-20, submission-ready pending HITL)

- **Live production (`v4.4.0`):** deployed on `https://one-atlas-wywx.atlassian.net` (`app.id`: `ari:cloud:ecosystem::app/5eccb300-374b-44ee-b687-2e6944c0235c`), zero `DEV` badge. `106/106` unit tests pass, `eslint src/` clean, `forge lint` 0 errors / 0 warnings (1 dev-env approval notice).
- **Seeded live surface (`MOBL` software project):** `MOBL-61..66` (Done, `JC Santos`) + `MOBL-67` (`Exception: custom EU data-retention terms for Acme renewal`, `Stalled — waiting on approver`, top `high confidence` precedent `MOBL-61` + `Approver: JC Santos` + `Open source`). `MOBL-61` verified green `Not stalled`.
- **Rovo Agent live:** `Precedent & Handoff Agent` fixed for plain async `action:` handlers (no `@forge/resolver` wrapper), verified end-to-end invoking `Read Skills for agents`, `Get stall signals`, and `Find precedent` and drafting an advisory handoff brief citing `JC Santos`.
- **Media ready:** 5 unclipped `1500×1000` (3:2) gallery PNGs in `assets/gallery/` (`02`, `03`, `04` regenerated 2026-12-20) + silent `1920×1080` `35.43s` final cut `demo/video/dealblocker-demo-v2.mp4` (gitignored per G5) + timestamped `demo/PITCH-OUTLINE.md`.
- **Remaining (strictly HITL):** user narration + public YouTube upload, Developer Console install share link, Devpost eligibility checkboxes, and optional org-admin opt-in if testing external `rovo:mcp`.
