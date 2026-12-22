# DealBlocker Radar

> Legal answered this exact question last month — the deal still waits three days. DealBlocker Radar surfaces precedent from closed tickets and drafts the approval brief.

CodeGeist 2026 submission · Category: **Apps for Business Teams** · App ID: `ari:cloud:ecosystem::app/5eccb300-374b-44ee-b687-2e6944c0235c`

## Problem

Cross-team sales, security, legal, and finance approvals stall because reviewers treat recurring exception requests as brand-new investigations. The precedent exists, but it is buried in closed tickets and policy pages nobody remembers to search.

## Features

1. **Precedent & Stall Card (`jira:issuePanel`, UI Kit 2)** — Deterministically detects stalled approval requests (`>48h` inactivity or `approval-pending` / `waiting-on-approver` labels; fresh issues are never falsely flagged) and ranks similar closed tickets and Confluence policy pages by request type, shared labels, keyword overlap, and policy citation. Every precedent shows an advisory confidence label (`high`/`medium`/`low`), matched signals, approver name, and source link.
2. **Rovo Precedent & Handoff Agent (`rovo:agent` + `rovo:skill` + `action`)** — Calls `find_precedent` and `get_stall_signals`, explains why prior rulings are *similar* (never *identical*), names the original approver, and drafts a handoff brief for a human to review and send.
3. **Deal-Desk MCP Tool (`rovo:mcp`)** — Exposes `find_precedent` and `get_stall_signals` over MCP for RevOps and deal-desk agents.

## Architecture

- **Forge UI Kit 2 (`render: native`)** — `jira:issuePanel` (`precedent-stall-card`)
- **Deterministic stall & ranking engine (`src/lib/stall.js`, `src/lib/precedent.js`)** — Pure, testable functions with zero LLM judgment in stall detection or ranking
- **Permission-filtered reads (`api.asUser()`)** — Zero `asApp()` calls; users only see precedents they have permission to read
- **REST-first retrieval** — Jira/Confluence REST searches drive ranking; Teamwork Graph runs only as a non-blocking reachability probe today
- **Runtime** — Node.js 24 (`nodejs24.x`, `arm64`, 256MB)

## Quickstart for judges (<90s)

1. Install DealBlocker Radar on a Jira + Confluence Cloud site.
2. Open a Jira Software (or JSM) issue → expand **Precedent & Stall Card** → click **Seed demo corpus**.
   - Idempotently creates **6 resolved exception tickets** (EU data retention, subprocessors, discount >25%, SOC 2 NDA, liability cap, UK residency), **2 Confluence policy pages**, and **1 stalled Acme renewal request** in a software project where the issue panel renders.
3. Click the **Open stalled request** link shown after seeding — the card flags **Stalled** and ranks the matching closed precedents with confidence labels, matched signals, approver names, and source links.
4. Click **Ask the agent** to open **Precedent & Handoff Agent** in Rovo Chat and draft an advisory handoff brief.
5. *(Optional MCP)* Add `https://mcp.atlassian.com/forge/v1/5eccb300-374b-44ee-b687-2e6944c0235c` in an MCP client after enabling external MCP access, then invoke `find_precedent` or `get_stall_signals`.

## Local development

```bash
pnpm install
pnpm test        # 106 unit tests (node --import ./test/register-loader.mjs --test)
pnpm lint        # eslint src/
forge lint
```

## License

MIT
