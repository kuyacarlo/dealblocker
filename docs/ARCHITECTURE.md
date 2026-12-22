# ARCHITECTURE — DealBlocker Radar

One Forge app. Jira issue panel + Rovo agent + MCP tool share the same
resolver core. Constraints: `CONSTRAINTS.md`. Scope findings: `JSM-SCOPE-CHECK.md`.

## Service map

```
JSM/Jira request ──► jira:issuePanel "Precedent & Stall Card" (UI Kit 2, render: native)
                        └─ resolver precedentResolver → getPrecedentCard
                             ├─ src/lib/rest.js      Jira/JSM/Confluence REST (asUser)
                             ├─ src/lib/stall.js     deterministic stall signals (pure)
                             ├─ src/lib/precedent.js deterministic ranking (pure)
                             ├─ src/lib/twg.js       TWG curated queries (accelerator)
                             └─ src/lib/precedentService.js orchestration → PrecedentCard

Rovo chat ──► rovo:agent "Precedent & Handoff Agent"
                 ├─ action find_precedent   (GET) → same precedentService
                 ├─ action get_stall_signals(GET) → stall.js only
                 └─ rovo:skill precedent-handoff (skills/precedent-handoff/SKILL.md)

External AI ──► rovo:mcp dealdesk-precedent → same two actions

Panel "Seed demo corpus" button ──► invoke seedDemoData → src/seed/seed.js
   (idempotent via label `dealblocker-demo`; asUser writes)
```

## Data shapes (see src/lib/types.js)

- `StallSignals` — isStalled, ageHours, statusCategory, signal strings. Pure.
- `Precedent` — kind issue|page, key, title, url, confidence
  (high|medium|low), score, matchedSignals[], approverAccountId, decidedAt.
- `PrecedentCard` — issue, stall, ranked precedents, notes, degraded flag.

Deterministic signals only: same request type, shared labels, keyword overlap
(≥20% token ratio), policy-page link. Confidence = count of independent
signal classes. LLM explains; never ranks (CONSTRAINTS §2).

## Scopes (declared in manifest.yml)

read:jira-work, write:jira-work (seeder only), read:jira-user,
read:servicedesk-request, read:confluence-content.all,
write:confluence-content (seeder only), storage:app, read:me,
read:graph:{issue:jira,page:confluence,user:atlassian,team:atlassian}.

No `write:servicedesk-request` — humans approve/transition in JSM UI.
Full rationale: `docs/JSM-SCOPE-CHECK.md`.

## Key platform facts (verified — see monorepo FORGE-VERIFY.md)

- `jira:issuePanel` works on JSM (new issue view); panel button requires
  issue-edit permission — agents OK, customers won't see it.
- `action:` modules (not `rovo:action:`); verbs GET/CREATE/UPDATE/DELETE/
  TRIGGER; GET-only for automation agents; 55s runtime cap.
- `rovo:skill` (Preview): `source.dir` → SKILL.md with frontmatter;
  `allowed-tools` is a space-delimited string matching
  `dependencies.tools`; `app.rovo` metadata required for skill/mcp apps
  (tag ≤8 chars — we use `dealblk`).
- `rovo:agent.prompt` as resource needs `resource:<key>;<file>` where the
  resource `path` is a directory.
- TWG: `api.asUser().requestTeamworkGraph(query, vars, opName)`; per-object
  `read:graph:*` scopes; silent empty on missing scope → we flag degraded.
- UI Kit 2 requires `render: native`; resource path points at the .jsx file.

## Status (2026-12-06, parallel-build override)

Code complete and locally verified (eslint clean; esbuild bundles resolver +
UI cleanly; pure-function unit check of stall/rank passes). **Deploy +
install + live TWG verification BLOCKED: forge credentials absent** —
`~/.local/share/Atlassian/Forge/` is empty, `forge whoami` → "Not logged in"
for both root and kaoru. Needs human `forge login` (or FORGE_EMAIL +
FORGE_API_TOKEN). See `docs/JSM-SCOPE-CHECK.md` status note.

Changes since scaffold: siteUrl threaded view-context → resolver →
rankPrecedents (absolute /browse + /wiki links, sibling pattern);
precedentService gained a site-wide fallback candidate search when the
issue's own project has <3 resolved matches; TWG failure downgraded to a
note (REST path is complete alone — no more permanent "degraded" banner);
seeder prefers a non-service_desk project and picks a real issuetype via
createmeta; policy pages now carry keyword-rich bodies and resolved issues
cite the policy page title (makes the policy-link signal real); ranking
confidence threshold + tiered keyword weight tuned so the true match reads
"high" and weak matches stay "medium".

## UNVERIFIED (validate on provisioned site — needs forge auth)

- `/rest/servicedeskapi/*` via `requestJira` path prefix.
- TWG curated field names in `src/lib/twg.js` (RESOLVED_BY_USER_QUERY,
  USER_CONTRIBUTED_PAGES_QUERY) — check curated-queries doc + explorer.
- Panel visibility for non-admin agents (edit-permission rule).
- JSM request issueType values for displayConditions (currently none set).
- `view.getContext().siteUrl` presence on jira:issuePanel (sibling relies on
  it; if absent, links stay relative — cosmetic only).

## Seed corpus (P0)

`src/seed/seed.js` — 6 resolved approval issues + 1 stalled request
(labels `dealblocker-demo`, `approval-pending`, `waiting-on-approver`) +
2 Confluence policy pages. Idempotent. Best-effort transition-to-Done.

## What agents must NOT do

- No `asApp`/`asUser`-less reads for user-facing data.
- No auto-approval, auto-send, or writes to JSM requests.
- No LLM in stall/ranking path.
- No claims of identical precedent — confidence labels always shown.
