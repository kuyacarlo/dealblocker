# EVAL — DealBlocker Radar demo video acceptance gates

Base: `/home/kaoru/projects/codegeist-2026/docs/DEMO-EVAL.md`. Updated
2026-12-20 after prod `v4.4.0` verification, `MOBL` corpus seeding, gallery
QA/regeneration, and `dealblocker-demo-v2.mp4` render/frame inspection.

## G1 — App live on site (all as user `kaoru`)

- [x] `pnpm test` green (`106/106` unit tests) + `eslint src/` clean + `forge lint` 0 errors, 0 warnings (1 dev-env approval notice) — verified 2026-12-20
- [x] `forge deploy -e production` succeeds (`v4.4.0`, `app.id`: `ari:cloud:ecosystem::app/5eccb300-374b-44ee-b687-2e6944c0235c`; `@forge/resolver` fix applied to Rovo/MCP `action:` handlers)
- [x] Production installs live on `https://one-atlas-wywx.atlassian.net` (zero `DEV` badge)
- [x] Seeded corpus live in Jira Software project `MOBL`: `MOBL-61..66` (Done, `JC Santos`) + **`MOBL-67`** (`Exception: custom EU data-retention terms for Acme renewal`, `Stalled — waiting on approver`)
- [x] Panel renders on `MOBL-67`: `Stalled — waiting on approver`, stall signals (`approval-pending`, `waiting-on-approver`), green `high confidence` `MOBL-61` EU DPA precedent + matched signals + `Approver: JC Santos` + `Open source` — verified 2026-12-20 in `assets/gallery/02-panel-flagged.png` and `demo/video/dealblocker-demo-v2.mp4`
- [x] No false stall on resolved ticket: `MOBL-61` (`Done`) shows green **`Not stalled`** badge — verified 2026-12-20 in `assets/gallery/03-panel-clean.png` and `demo/video/dealblocker-demo-v2.mp4`
- [x] Live Rovo Chat (`Precedent & Handoff Agent`) invokes `Read Skills for agents`, `Get stall signals`, and `Find precedent`, returning stall signals + cited high-confidence precedents (`JC Santos`) + `Advisory Handoff Brief (Draft)` with advisory disclaimer — verified 2026-12-20 in `assets/gallery/04-rovo-agent.png` and `demo/video/dealblocker-demo-v2.mp4`
- [x] REST fallback ranks reliably with zero LLM calls in stall detection or ranking

## G2 — Capture

- [x] Playwright `recordVideo` at native `1920×1080` (`deviceScaleFactor: 1`, `document.documentElement.style.zoom = '1.2'`) — zero gray border matte, zero login page, zero `DEV` badge, zero fake glowing cursor dot
- [ ] Native OS cursor visible (Playwright headless omits OS cursor; smooth real scrolling and clean cuts guide attention instead)

## G3 — Demo beats (`demo/video/dealblocker-demo-v2.mp4`)

- [ ] B1 Seed click on camera (corpus pre-seeded in `MOBL-61..67` to keep `v2` tight at `35.4s`; **Seed demo corpus** button visible on screen at `00:11–00:13`)
- [x] B2 Stall flag on `MOBL-67` (`Stalled — waiting on approver` + explicit label stall signals visible `00:04.2–00:09.5`)
- [x] B3 Top precedent cited (`MOBL-61`, `high confidence`, matched signals, `Approver: JC Santos`, `Open source`; `"Precedents are advisory — similar is not identical"` visible `00:11–00:13`)
- [x] B4 Rovo agent live tool invocation + `Advisory Handoff Brief (Draft)` naming `JC Santos` for human review (`00:13.6–00:28.4`, thinking pause trimmed cleanly)
- [ ] B5 MCP `find_precedent` terminal footage (omitted from `v2`; do NOT narrate as shown — external `rovo:mcp` requires org-admin opt-in)
- [x] B6 Clean negative control: `MOBL-61` (`Done`) shows green `Not stalled` badge (`00:28.4–00:32.9`); determinism covered by `106/106` unit tests

## G4 — Edit & Gallery QA

- [x] `demo/video/dealblocker-demo-v2.mp4`: `1920×1080`, H.264 `yuv420p`, `30 fps`, silent (no audio track), `1.0×` real-time, `35.43s`, `1.83 MiB`, no border matte, crisp legible text, `2.5s` `logo-full-1120.png` fade-in/out endcard on `#0d0e12` — verified via `ffprobe` + full `read_file` frame review 2026-12-20
- [x] All 5 3:2 (`1500×1000`) gallery PNGs inspected 2026-12-20; `02-panel-flagged.png`, `03-panel-clean.png`, and `04-rovo-agent.png` regenerated unclipped from exact `16:9` frames (`01-cover.png` and `05-architecture.png` passed)

## G5 — Handoff

- [x] `demo/video/dealblocker-demo-v2.mp4` uncommitted (gitignored per G5); `demo/PITCH-OUTLINE.md` synced to exact `v2` timestamps
- [ ] [HITL] Record human narration over `v2`, upload public YouTube video, paste YouTube URL + Developer Console install share link + eligibility checkboxes into Devpost (`docs/SUBMISSION.md`)

## Auto-fail checks (all clear)

No "identical" match claims · no stall on resolved `MOBL-61` · every precedent
cited with approver & link · human-reviewed draft only (no auto-send) · zero LLM
in ranking path · real live Atlassian UI (no mocks) · silent cut (no TTS) ·
native `1920×1080` capture · no `DEV` badge.

## Known caveats

- `rovo:mcp` external endpoint requires org-admin opt-in in Connected Apps (HTTP 404 before opt-in); not shown in `v2`.
- Polaris (`product_discovery`) views do not render `jira:issuePanel`; seeder targets a `software` project (`MOBL`).
- `01-cover.png` uses a slightly earlier `MOBL-67` crop inside its right-hand preview card where `Approver: JC Santos` sits at the bottom edge; readable and clean, left unchanged.
