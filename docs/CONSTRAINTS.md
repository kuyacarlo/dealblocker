# CONSTRAINTS — DealBlocker Radar

Inherits all of `/docs/CONSTRAINTS.md` (shared root). Project-specific overrides/additions:

## Scope

1. **Max 3 features** (Precedent & Stall Card, Rovo Precedent & Handoff Agent, Deal-Desk MCP tool). No fourth.
2. **"Similar" ≠ "same".** The product surfaces precedents for human judgment — it must label confidence and never claim two requests are identical. Deterministic signals (labels, request type, policy page links) rank; LLM only explains.
3. **Permission-awareness is a feature.** `asUser()` everywhere; the demo should show a restricted user getting filtered results, not an error.
4. **No auto-approval or auto-send.** Agent drafts briefs; humans send.
5. **TWG-first, REST fallback**; seeder creates the historical ticket corpus (≥6 resolved + 2 policy pages + 1 stalled).

## Category note

Business Teams overlaps 2025 winners (Frank., Sidekick4All) — differentiation is *precedent retrieval across closed tickets*, not onboarding/helpdesk. Keep the wedge narrow: stalled cross-functional approvals only.

## Dates

Same hard dates as siblings (hard freeze Dec 19, submit by Dec 21). Tier dates set at activation — see `docs/ROADMAP.md`.

## Kill criteria (project-specific)

- If JSM scopes block the issue panel on the demo site → fall back to Jira Software panel framing ("approval request" instead of "JSM request") — weaker but shippable.
- If precedent ranking can't beat naive text search in seeded demo by MVP freeze → ship the stall-detection + human-curated precedent list (simpler, still demos).
