# ROADMAP — DealBlocker Radar (project 3 of 3)

**STATUS 2026-12-20:** Tiers 0, 1, and 2 are **COMPLETE and live in production (`v4.4.0`)** on `https://one-atlas-wywx.atlassian.net` (`app.id`: `ari:cloud:ecosystem::app/5eccb300-374b-44ee-b687-2e6944c0235c`). `106/106` unit tests pass, `eslint src/` clean, `forge lint` 0 errors / 0 warnings. Seeded corpus is live in `MOBL`: `MOBL-61..66` (Done, `JC Santos`; `MOBL-61` verified green `Not stalled`) + `MOBL-67` (`Stalled — waiting on approver`, top `high confidence` precedent `MOBL-61`). Rovo `Precedent & Handoff Agent` verified live after plain-handler fix. All 5 gallery PNGs (`assets/gallery/`) and silent `1920×1080` `35.43s` demo cut (`demo/video/dealblocker-demo-v2.mp4`) are verified. Only HITL Devpost steps remain (narration/YouTube upload, install share link, eligibility checkboxes; external `rovo:mcp` requires org-admin opt-in).

Skeleton — activates last (~Dec 13–15) or if an earlier project slips. Shared dates in `/docs/CONSTRAINTS.md`.

## Tier 0 — Foundation

- Reuse provisioned site + forge login (shared)
- Manifest: JSM/Jira issue panel + rovo:agent/action/skill/mcp
- TWG queries: team nodes, resolved issues, Confluence policy pages
- REST fallback (JSM request REST API + Confluence search)
- Seed script: ≥6 resolved Sec/Legal tickets, 2 policy pages, 1 stalled request

## Tier 1 — MVP

- Precedent & Stall Card panel (stall flag + ranked precedents with citations)
- Seed → demo <90s
- Permission-filtered demo state

## Tier 2 — v1

- Rovo Precedent & Handoff Agent + approval-brief draft
- `find_precedent` MCP tool
- Human-approved send/action
- Demo recording via shared pipeline; Devpost submission (last slot)

## Tier 3 — Future

- Queue-level stall dashboard, CRM/Slack precedent push, Marketplace listing
