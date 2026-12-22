# SUBMISSION — DealBlocker Radar (Devpost paste-ready, project 3 of 3)

Status: DRAFT READY — mirrors the Devpost form field-for-field. Only HITL fields (install share link, YouTube URL, eligibility checkboxes) remain.

---

## General info

### Project name

DealBlocker Radar

### Elevator pitch

> Legal answered this exact question last month — the deal still waits three days. DealBlocker Radar surfaces precedent from closed tickets and drafts the approval brief.

---

## Project Story — About the project

```markdown
## Inspiration

Cross-team sales, security, legal, and finance approvals stall because reviewers treat recurring exception requests as novel investigations. The precedent already exists, but it is trapped inside closed tickets and policy pages that nobody remembers to search.

## What it does

DealBlocker Radar puts a **Precedent & Stall Card** (`jira:issuePanel`, UI Kit 2) on Jira and JSM issues. It flags requests stalled `>48h` (or tagged `approval-pending` / `waiting-on-approver`) without falsely flagging fresh tickets, and deterministically ranks similar closed tickets and Confluence policy pages with advisory confidence labels (`high`/`medium`/`low`), matched signals, approver display names, and source links. A Rovo **Precedent & Handoff Agent** calls `find_precedent` and `get_stall_signals` to draft an advisory handoff brief naming the original approver for a human to review and send. Both read tools are also declared over `rovo:mcp`.

## How we built it

- **Single serverless Forge app** (Node.js 24, UI Kit 2 `render: native`).
- **Deterministic stall & ranking engine** (`src/lib/stall.js`, `src/lib/precedent.js`): scores closed precedents by request type, shared labels, keyword overlap, and policy citation — zero LLM judgment in stall detection or ranking.
- **Permission-filtered reads (`api.asUser()`)**: users only see precedents their Atlassian account is allowed to read.
- **REST-first retrieval**: Jira/Confluence REST searches power every ranking result reliably; Teamwork Graph runs as a non-blocking reachability probe.

## Challenges we ran into

- **Avoiding false stalls on fresh tickets**: early logic treated any `indeterminate` status as stalled; tightened to require `>48h` inactivity or explicit waiting labels.
- **Forge `action:` handler envelope**: Rovo/MCP action modules expect plain async `(payload, context)` exports, not `@forge/resolver` definitions — fixing this prevented runtime crashes when invoked from Rovo Chat.
- **Project-type panel visibility**: Polaris (`product_discovery`) views do not render `jira:issuePanel`; updated the seeder to target a `software` project so judges always land on a live card after seeding.
- **Honest "similar ≠ identical" framing**: every surface labels precedents as advisory with exact matched signals and confidence tiers.

## Accomplishments that we're proud of

- 106 passing unit tests plus clean ESLint and `forge lint` (`v4.4.0` deployed to production, Runs on Atlassian eligible).
- One-click **Seed demo corpus** creates 6 resolved exception tickets (EU data retention, subprocessors, discount >25%, SOC 2 NDA, liability cap, UK residency), 2 Confluence policy pages, and 1 stalled Acme renewal ticket in under 90 seconds.
- Clean separation between deterministic ranking and human-reviewed Rovo handoff drafting.

## What we learned

Precedent retrieval earns trust only when it shows *why* two requests matched and refuses to overclaim equivalence. Small, deterministic scoring rules paired with source links beat opaque semantic matches for approval workflows.

## What's next for DealBlocker Radar

- Queue-level stall digest across JSM intake queues.
- Full Teamwork Graph traversal once curated approval-edge queries stabilize.
- CRM/Slack notification handoff after human approval.
```

---

## Built with

`Atlassian Forge` · `Jira Service Management` · `Jira` · `Confluence` · `Rovo` · `Model Context Protocol` · `UI Kit` · `Node.js` · `JavaScript` · `AI Agents` · `B2B SaaS`

---

## Try it out

- Install link:

  [![Install now](https://img.shields.io/badge/Install%20now-Jira%20%2B%20Confluence-0052CC?style=for-the-badge&logo=atlassian&logoColor=white)](https://is.gd/zm5WRV)
- Repo: https://github.com/kuyacarlo/dealblocker
- Live demo site: https://one-atlas-wywx.atlassian.net

---

## Project Media (≤15 images, JPG/PNG/GIF, 3:2, ≤5MB)

Curated 3:2 (`1500×1000`) gallery assets live in `assets/gallery/`:

1. `01-cover.png` — Branded DealBlocker Radar cover card
2. `02-panel-flagged.png` — Precedent & Stall Card on stalled Acme EU retention request (`MOBL-67`)
3. `03-panel-clean.png` — Resolved ticket `MOBL-61` (`Not stalled`)
4. `04-rovo-agent.png` — Rovo Precedent & Handoff Agent live response in Rovo Chat
5. `05-architecture.png` — Architecture diagram (deterministic ranking + `asUser()` + Rovo + MCP)

## Demo video URL

- YouTube **public** only. First 5 min reviewed; ours ≤3:00.
- Cut: `demo/video/dealblocker-demo-v2.mp4` (silent, ready for narration). [HITL — upload public YouTube URL]

---

## Additional info (judges/organizers only)

### Submitter Type

Individual (solo entry)

### Submitter Country of Residence

Philippines

### Province (only if residing in Canada)

N/A

### Organization Name

N/A

### What date did you start this project?

2026-12-06

### Is your project new, or did it exist before October 27, 2026?

New. All code, docs, and design were created during the submission period.

### Installation link for judges

[HITL — generate via Developer Console "Start sharing your app"]

### Testing instructions / credentials for judges

> 1. Install **DealBlocker Radar** on a Jira + Confluence Cloud site (Jira Service Management recommended).
> 2. Open any Jira Software or JSM issue → expand **Precedent & Stall Card** → click **Seed demo corpus**.
>    Creates 6 resolved exception tickets, 2 Confluence policy pages, and 1 stalled Acme EU data-retention renewal request in a software project in under 90 seconds.
> 3. Click the **Open stalled request** link — the card displays **Stalled** and ranks matching closed precedents with confidence labels, matched signals, approver names, and source links.
> 4. Click **Ask the agent** to open **Precedent & Handoff Agent** in Rovo Chat and draft an advisory handoff brief naming the original approver (human reviews and sends).
> 5. *(Optional MCP)* Add `https://mcp.atlassian.com/forge/v1/5eccb300-374b-44ee-b687-2e6944c0235c` in an MCP client after enabling external MCP access in Connected Apps, then call `find_precedent` or `get_stall_signals`.
> No credentials needed beyond the judge's own Atlassian account; all reads run `asUser`.

### App ID (Developer Console)

`ari:cloud:ecosystem::app/5eccb300-374b-44ee-b687-2e6944c0235c`

### How the project meets the technology requirement

> DealBlocker Radar is a Forge app integrating **Jira / Jira Service Management** (`jira:issuePanel`, UI Kit 2), **Confluence** (policy page search via REST), and **Rovo** (`rovo:agent`, `rovo:skill`, `action`, and `rovo:mcp` exposing `find_precedent` and `get_stall_signals`). All reads run `asUser()`.

### Category

Apps for Business Teams

### Why this track

Legal, InfoSec, and Finance exception approvals are cross-functional business workflows. DealBlocker Radar targets the precedent gap across closed tickets, not ticket triage alone.

### Which Bonus Prize

Best Agents (`rovo:agent` + `rovo:skill` + 2 `action` modules drafting cited, human-reviewed approval briefs). Note: external `rovo:mcp` endpoints require HITL org-admin opt-in; verified HTTP 404 before opt-in.

### Marketplace bonus URL

Not submitted — Marketplace review timelines exceed the hackathon runway.

### Forge experience

> Forge made it fast to ship a serverless approval-precedent card directly inside Jira and JSM with `api.asUser()` permission filtering. The biggest gotcha was distinguishing `@forge/resolver` envelopes (for UI Kit panels) from plain async `(payload, context)` handlers (for `action:` modules), plus discovering that Polaris views don't render `jira:issuePanel`.

### AI tools leveraged

> Coding agents for implementation, test suites, and docs; Playwright for automated live verification and demo capture. Stall detection and precedent ranking are 100% deterministic and covered by 106 unit tests.

### How much did this hackathon help you develop new skills or knowledge?

> Built fluency in Forge cross-product panels (Jira Software vs JSM vs Polaris), Rovo action contracts, deterministic ranking design, and permission-aware precedent retrieval.

### How likely are you to use Forge/Atlassian again?

> Very likely — putting lightweight, permission-filtered precedent tools directly inside existing approval views avoids creating yet another standalone dashboard.

### Eligibility confirmations

- [ ] I am at least the age of majority where I reside — confirm [HITL]
- [ ] I am from an eligible jurisdiction — Philippines, verify not on excluded list [HITL]
- [ ] I am not an employee/representative/agent of the Promotion Entities — confirm [HITL]
