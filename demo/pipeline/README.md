# Pipeline README — DealBlocker Radar demo re-record

Canonical edit recipe + capture rig: `projects/decisionguard/demo/pipeline/README.md` (monorepo). Shared rig: `demo/browser/` at monorepo root (auth `.auth/jira-user.json`, playwright-core).

## This project's pieces

- Recorder: `demo/pipeline/record-demo.mjs` — `node demo/pipeline/record-demo.mjs [ISSUE_KEY]` (default SECOPS-164 live JSM issue). Outputs `demo/video/rawNN.webm` + `beatsNN.json`.
- G1 harness: `demo/pipeline/verify-g1.mjs` — run as user `kaoru`.
- Beats to capture (see `demo/EVAL.md` G3): seed click ("Seeded 7 issues into CX") → stall flag on SECOPS-164 (>48h evidence) → ranked precedents (link + approver accountId + confidence, advisory "similar" only) → Rovo agent handoff brief (human sends) → optional MCP `find_precedent` terminal beat.
- Demo surface: **JSM issue view (SECOPS project)** — CX project view does NOT render the panel (known risk, verified 2026-12-16).
- Seed button label: **"Seed demo corpus"** (lowercase 'd'/'c' — verified in `src/frontend/index.jsx`).
- Logo endcard: `assets/logo-512.png` + `logo-full-1120.png` (PNG only — no SVG lockup yet).

## Before recording

1. Remove the fake-cursor injection (known "agent-generated" tell — see `docs/DEMO-EVAL.md` G2/G3 and DecisionGuard feedback log); record native cursor.
2. Verify no DEV badge (production install only).
3. Keep ranges free of layout shifts (pixel-diff; trim sidebar-collapse jump).
4. Never show a stall flag on a fresh/non-stalled issue (auto-fail).
