<div align="center">

<img src="assets/dealblocker-icon.svg" alt="DealBlocker Radar Logo" width="120" />

# DealBlocker Radar

**Legal answered this exact question last month — the deal still waits three days.**

A precedent radar for stalled approvals: surfaces similar resolved tickets and policy pages with cited confidence, names the original approver, and drafts the handoff brief — advisory, permission-aware, and human-approved.

<p>
  <a href="https://developer.atlassian.com/console/install/5eccb300-374b-44ee-b687-2e6944c0235c?signature=AYABeMX012r24atQkn1TdGhQZAMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB337cKxFRax3w2GJflUU3IwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE1QzpZzlu%2BZiawB7wIBEIA7RdzUyP5APddVj7tOv72VwWyB7c12diJPPQ6X8AuL6S7qZBeN3wR1AME40SmyD0eVbm%2FlDkDyGk3SalkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHVNWBuT7EU2eSCKvT6OVPrAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMOCwMSHsHaBs%2BNFhxAgEQgDuk7I88jrIvCFdGSSzyE6KtEPskQ89G04BFmLqMAMwNi5CD2CnkfDTTp5KO8JqfqYVwkD053CzjHn6JkgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAVggQ%2BA9EvU6OO6MdH3sZ8QAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw9Gb91Ma7j7eirM%2BwCARCAOwj0DN2LYmtbLjBBJuF%2F0hEOUlcmPtDQXcKu8a148TEXtZren%2F2WzKA6GtI%2FWw7YoqvCLhfrVGoNBP3lAgAAAAAMAAAQAAAAAAAAAAAAAAAAANTeecDCwNgHF3lJe9TcvUr%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJjQ%2FF5heZwXmEvWD3f3k72x2dqmD1DaX5ygmRC9jGdvDJ22rruFWLx%2Bg07SIj48c84l7fMQkhyA659x3bB1xL8dLA%3D&product=jira&product=confluence"><img src="https://img.shields.io/badge/Install_on_Atlassian-Jira%20%2B%20Confluence-0052CC?logo=atlassian&logoColor=white" alt="Install on Atlassian" /></a>
  <img src="https://img.shields.io/badge/Atlassian%20Forge-App-0052CC" alt="Forge Badge" />
  <img src="https://img.shields.io/badge/Jira%20%2B%20JSM-Issue%20Panel-blue" alt="Jira Badge" />
  <img src="https://img.shields.io/badge/Confluence-Policy%20Pages-blue" alt="Confluence Badge" />
  <img src="https://img.shields.io/badge/Rovo-Agent%20%2B%20MCP-1E88E5" alt="Rovo Badge" />
  <img src="https://img.shields.io/badge/Teamwork%20Graph-Probe-2684FF" alt="TWG Badge" />
  <img src="https://img.shields.io/badge/Runtime-Node.js%2024-green" alt="Node Badge" />
  <img src="https://img.shields.io/badge/Hackathon-CodeGeist%202026-orange" alt="Hackathon Badge" />
</p>

</div>

---

## Demo

**Flagged — `MOBL-67` stalled approval** (high-confidence precedent `MOBL-61`, approver `JC Santos`)

<img src="assets/demo/panel-flagged.png" alt="Precedent and Stall Card on MOBL-67" width="900" />

| **Clean — `MOBL-61` not stalled** | **Rovo agent — `Precedent & Handoff Agent` advisory brief** |
|---|---|
| ![](assets/demo/panel-clean.png) | ![](assets/demo/rovo-agent.png) |

<sub>Live on <code>one-atlas-wywx.atlassian.net</code> — narrated demo video: YouTube link coming soon.</sub>

---

## 🧩 Problem

Cross-team sales, security, legal, and finance approvals stall because reviewers treat recurring exception requests as brand-new investigations. The precedent already exists — buried in closed tickets and policy pages nobody remembers to search. Every stalled approval is a deal waiting on an answer the org has already given.

---

## 🌟 Vision

A deal desk where "have we approved this before?" is answered in seconds, with the original approver's name attached — and every precedent shows *why* it matched, never overclaiming that two requests are identical.

---

## 🎯 Purpose

Built for **CodeGeist 2026** (Atlassian Forge hackathon, *Apps for Business Teams*), DealBlocker Radar puts precedent retrieval where approvals live — the Jira/JSM issue — and packages the same lookups for Rovo agents and MCP clients. Deterministic ranking decides what's similar; humans decide what happens next.

---

## 👥 Target Users

- **Primary — Deal desks, RevOps, and approvers** (sales/security/legal/finance) drowning in recurring exception requests: instant precedent + an advisory handoff brief instead of a fresh investigation.
- **Secondary — Support/ops teams** triaging stalled cross-team requests in JSM queues.

---

## ✨ Features

- **Precedent & Stall Card (`jira:issuePanel`, UI Kit 2)** — Deterministically detects stalled approval requests (`>48h` inactivity or `approval-pending` / `waiting-on-approver` labels; fresh issues are never falsely flagged) and ranks similar closed tickets and Confluence policy pages by request type, shared labels, keyword overlap, and policy citation. Every precedent shows an advisory confidence label (`high`/`medium`/`low`), matched signals, approver name, and source link.
- **Rovo Precedent & Handoff Agent (`rovo:agent` + `rovo:skill` + `action`)** — Calls `find_precedent` and `get_stall_signals`, explains why prior rulings are *similar* (never *identical*), names the original approver, and drafts a handoff brief for a human to review and send.
- **Deal-Desk MCP Tool (`rovo:mcp`)** — Exposes `find_precedent` and `get_stall_signals` over MCP for RevOps and deal-desk agents.
- **One-click Seed demo corpus** — Idempotently creates 6 resolved exception tickets, 2 Confluence policy pages, and 1 stalled Acme renewal request in under 90 seconds.

---

## 🛠️ Tech Stack

`Atlassian Forge` · `Jira` · `Jira Service Management` · `Confluence` · `Rovo` (`agent`/`action`/`skill`/`mcp`) · `Model Context Protocol` · `UI Kit 2` · `Node.js 24` · `React` · `JavaScript`

---

## 🏗️ Architecture

- **Forge UI Kit 2 (`render: native`)** — `jira:issuePanel` (`precedent-stall-card`)
- **Deterministic stall & ranking engine (`src/lib/stall.js`, `src/lib/precedent.js`)** — Pure, testable functions with zero LLM judgment in stall detection or ranking
- **Permission-filtered reads (`api.asUser()`)** — Zero `asApp()` calls; users only see precedents they have permission to read
- **REST-first retrieval** — Jira/Confluence REST searches drive ranking; Teamwork Graph runs only as a non-blocking reachability probe today
- **Runtime** — Node.js 24 (`nodejs24.x`, `arm64`, 256MB)

### Directory Structure

```
├── manifest.yml                  # Forge app: modules, scopes, Rovo agent + MCP
├── src/
│   ├── resolvers/precedent.js    # invoke() resolver for the issue panel
│   ├── actions/                  # findPrecedent / getStallSignals handlers
│   ├── rovo/prompt.md            # Rovo agent system prompt
│   ├── lib/
│   │   ├── stall.js              # deterministic stall detection (>48h / labels)
│   │   ├── precedent.js          # deterministic precedent scoring/ranking
│   │   ├── precedentService.js   # retrieval orchestration
│   │   ├── rest.js               # Jira/Confluence REST clients (asUser)
│   │   └── twg.js                # Teamwork Graph reachability probe
│   └── seed/seed.js              # idempotent demo-corpus seeder
├── test/                         # node --test suites (106 tests) + shims
├── assets/                       # logos + demo screenshot gallery
└── skills/precedent-handoff/     # Rovo skill definition
```

---

## 🚀 How to Run Locally

### Prerequisites

- [Node.js 24+](https://nodejs.org/) and [pnpm](https://pnpm.io/)
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/) (`npm i -g @forge/cli`)

### Setup

```bash
pnpm install
pnpm test        # 106 unit tests (node --import ./test/register-loader.mjs --test)
pnpm lint        # eslint src/
forge lint
forge deploy     # deploy to your Forge environment
# then install on a Jira/Confluence site via Developer Console
```

### Judge quickstart (<90s)

1. Install DealBlocker Radar on a Jira + Confluence Cloud site (Jira Service Management recommended).
2. Open a Jira Software (or JSM) issue → expand **Precedent & Stall Card** → click **Seed demo corpus**.
   - Idempotently creates **6 resolved exception tickets** (EU data retention, subprocessors, discount >25%, SOC 2 NDA, liability cap, UK residency), **2 Confluence policy pages**, and **1 stalled Acme renewal request**.
3. Click the **Open stalled request** link shown after seeding — the card flags **Stalled** and ranks the matching closed precedents with confidence labels, matched signals, approver names, and source links.
4. Click **Ask the agent** to open **Precedent & Handoff Agent** in Rovo Chat and draft an advisory handoff brief.
5. *(Optional MCP)* Add `https://mcp.atlassian.com/forge/v1/5eccb300-374b-44ee-b687-2e6944c0235c` in an MCP client after enabling external MCP access, then invoke `find_precedent` or `get_stall_signals`.

---

## 🌐 Deployment

Live production (`v4.4.0`) on the CodeGeist 2026 provisioned site: **https://one-atlas-wywx.atlassian.net** — zero DEV badge.

**[Install DealBlocker Radar on Jira + Confluence](https://developer.atlassian.com/console/install/5eccb300-374b-44ee-b687-2e6944c0235c?signature=AYABeMX012r24atQkn1TdGhQZAMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB337cKxFRax3w2GJflUU3IwAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDE1QzpZzlu%2BZiawB7wIBEIA7RdzUyP5APddVj7tOv72VwWyB7c12diJPPQ6X8AuL6S7qZBeN3wR1AME40SmyD0eVbm%2FlDkDyGk3SalkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgHVNWBuT7EU2eSCKvT6OVPrAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMOCwMSHsHaBs%2BNFhxAgEQgDuk7I88jrIvCFdGSSzyE6KtEPskQ89G04BFmLqMAMwNi5CD2CnkfDTTp5KO8JqfqYVwkD053CzjHn6JkgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAVggQ%2BA9EvU6OO6MdH3sZ8QAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAw9Gb91Ma7j7eirM%2BwCARCAOwj0DN2LYmtbLjBBJuF%2F0hEOUlcmPtDQXcKu8a148TEXtZren%2F2WzKA6GtI%2FWw7YoqvCLhfrVGoNBP3lAgAAAAAMAAAQAAAAAAAAAAAAAAAAANTeecDCwNgHF3lJe9TcvUr%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJjQ%2FF5heZwXmEvWD3f3k72x2dqmD1DaX5ygmRC9jGdvDJ22rruFWLx%2Bg07SIj48c84l7fMQkhyA659x3bB1xL8dLA%3D&product=jira&product=confluence)**.

---

## 👨‍💻 Team

**Team:** Solo entry — built by [@kuyacarlo](https://github.com/kuyacarlo) with AI agents.

---

## 🗺️ Roadmap

- Queue-level stall digest across JSM intake queues
- Full Teamwork Graph traversal once curated approval-edge queries stabilize
- CRM/Slack notification handoff after human approval

---

## Why Forge?

Approvals and their precedents already live in Jira, JSM, and Confluence — Forge puts the radar *on the ticket itself* and exposes the same tools to Rovo and MCP clients, so the deal desk, the approver, and the agent all query one source of truth. Deterministic scoring keeps "similar" honest: it shows matched signals and confidence instead of an opaque similarity score.

---

## 📜 License

MIT
