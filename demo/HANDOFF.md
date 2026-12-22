# DealBlocker demo handoff

**Untracked `demo/` is load-bearing — never delete it to "clean" the tree.**
(An agent did exactly that on 2026-12-16 and destroyed the original harness;
this regenerated copy is committed to git instead. Shots/video stay untracked.)

## Live state (2026-12-16)

- App: DealBlocker Radar, production v4.2.0 deployed + upgraded on
  `one-atlas-wywx.atlassian.net` (Jira + Confluence).
- Panel verified live on SECOPS-164 (JSM): stall banner, 7 cited precedents.
- Seed verified: CX-11..16 resolved, CX-17 stalled (approval-pending labels),
  policy pages 5373953 / 5373975.
- CX is a Polaris project — its issue view does NOT render the panel.
  Demo surface = SECOPS (JSM).

## Run the G1 smoke

```bash
export PATH="/home/kaoru/.local/share/pnpm/nodejs/22.23.4/bin:/home/kaoru/.local/share/pnpm:$PATH"
node demo/pipeline/verify-g1.mjs SECOPS-164
```

Asserts per gate (PASS/FAIL lines, exit non-zero on any failure):
panel renders → stall signal present → ≥1 precedent with citation tension
(link text present) → seed button present. Handles the Forge
"Allow access" consent popup (id.atlassian.com authorize page) when present.
Auth: storageState `~/projects/codegeist-2026/demo/browser/.auth/jira-user.json`.

## Record a take

```bash
node demo/pipeline/record-demo.mjs SECOPS-164
```

Playwright recordVideo → `demo/video/rawNN.webm` + `beatsNN.json`.
Edit per EVAL G4 (v7 recipe: 1440×810 crop, `#0d0e12` canvas, amber
underline highlights, logo endcard). Logo: create in `assets/` following
`decisionguard/assets/` pattern before endcard.

## Watch-items

- JSM issue view chrome differs from Jira software view; check highlight rects before encoding.
- Panel lazy-mounts on scroll — scroll the card header into view before asserting/clicking.
- Consent: first panel load per user shows platform "Allow access" — click through popup (`auth.atlassian.com/authorize` Allow button).
