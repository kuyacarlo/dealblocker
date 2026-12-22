# JSM SCOPE CHECK — DealBlocker Radar Tier 0 (verified 2026-12-06)

> **STATUS 2026-12-06 (build pass):** scope verdict stands — JSM path not
> blocked, no fallback needed. All code hardened and locally verified.
> **BLOCKER: `forge login` credentials are absent on this machine**
> (`~/.local/share/Atlassian/Forge/` empty; `forge whoami` fails as both
> root and kaoru; no FORGE_API_TOKEN in env/files). `forge deploy`,
> `forge lint`, and `forge install` all stop at auth. Human must re-run
> `forge login` (or export FORGE_EMAIL/FORGE_API_TOKEN), then:
> `forge deploy --non-interactive && forge install --site one-atlas-wywx
> --non-interactive` (confirm exact flags), then click "Seed demo corpus"
> on any issue panel and open the seeded stalled request.

Closes the FORGE-VERIFY gap: JSM-specific OAuth scopes + panel/module support.
Sources: developer.atlassian.com manifest reference + scopes pages (fetched live).

## Verdict: JSM path is NOT blocked — no Jira-panel fallback needed

`jira:issuePanel` explicitly "can be used in Jira and **Jira Service Management**"
and renders in the new issue view, which is where JSM requests appear for
agents. The JSM-specific Forge modules that exist are all **customer-portal**
surfaces (portalRequestDetail, portalSubheader, queuePage, etc.) — wrong
audience for deal-desk reviewers, so `jira:issuePanel` on the agent-side issue
view is the correct surface.

## Panel caveats (verify on provisioned site)

- Panel button visibility: "Only users with permission to **edit** the Jira
  issue can see the configured button." Deal-desk agents can transition
  requests, so OK; read-only customer accounts won't see it — acceptable, this
  is an internal tool. Confirm a non-admin agent sees the button.
- `displayConditions.issueType` matches the Jira issue type. JSM request
  issue types vary by request type config — do NOT gate the panel on a single
  issueType; leave unconditional for MVP.
- Old issue view is unsupported — provisioned site default is new view.

## Scopes declared in manifest.yml (classic scopes preferred per docs)

| Scope | Why |
|---|---|
| `read:jira-work` | issue read + JQL search for precedents |
| `write:jira-work` | seeder creates demo issues only |
| `read:jira-user` | assignee/reporter accountIds for approver credit |
| `read:servicedesk-request` | JSM request detail, approvals, participants, transitions (classic scope covers `/rest/servicedeskapi/*`) |
| `read:confluence-content.all` | policy page search (CQL) |
| `write:confluence-content` | seeder creates 2 policy pages only |
| `storage:app` | seeder idempotency flags / prefs |
| `read:graph:issue:jira`, `read:graph:page:confluence`, `read:graph:user:atlassian`, `read:graph:team:atlassian` | TWG per-object scopes (accelerator path) |

Notes:
- `write:servicedesk-request` deliberately NOT declared — the product never
  transitions/approves requests; humans do that in the JSM UI.
- JSM permissions still gate data regardless of scopes (docs confirm scopes
  don't override servicedesk permissions) — permission-filtered demo holds.
- Granular JSM scopes exist (`read:request:jira-service-management`,
  `read:request.approval:jira-service-management`, etc.) — classic
  `read:servicedesk-request` covers our reads; switch only if lint/consent
  complains.

## REST surface used

- `requestJira('/rest/api/3/issue/...')`, `/rest/api/3/search` — precedents.
- `requestJira('/rest/servicedeskapi/request/{id}')` + `/approval` — JSM
  enrichment. **UNVERIFIED**: whether requestJira accepts the servicedeskapi
  path prefix on the provisioned site; fallback is `/rest/api/3` issue data
  only (approvals section just stays empty).
- `requestConfluence('/rest/api/content/search?cql=...')` — policy pages.
- `api.asUser().requestTeamworkGraph(query, vars, opName)` — TWG wrapper in
  `src/lib/twg.js`; curated field names still UNVERIFIED (see ARCHITECTURE).

## Kill-criteria check

CONSTRAINTS fallback ("JSM scopes block the issue panel → Jira Software panel")
does NOT trigger: panel module works on JSM requests. Remaining risk is
runtime-only (edit-permission button visibility, servicedeskapi path) — both
are verify-on-site items, not blockers to scaffolding.
