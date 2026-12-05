# PRD — DealBlocker Radar (project 3 of 3)

Status: v0 skeleton — expand during its Tier 0. Source: `docs/DECISION.md` + `research/google-strategy.pdf.txt` Rank 3.
Category: **Apps for Business Teams** (B2B SaaS legal/infoSec/finance/RevOps intake on JSM + Confluence).

## Problem

Cross-team approval requests stall for days because reviewers treat routine exception requests as novel investigations — the precedent exists, but it's trapped inside closed JSM tickets and isolated Confluence memos across adjacent teams. Static KB search matches FAQ articles, not person-to-decision precedents.

One sentence: *Legal already answered this exact question last month — the deal still waits three days because nobody can see it.*

## ICP

50–500 person B2B SaaS companies running Legal, InfoSec, Finance, or RevOps intake queues on **Jira Service Management** + Confluence.
**Not for:** pure bug-tracking squads, B2C helpdesks with repetitive tickets.

## Measures of success

1. Fresh-site seed → stalled JSM request shows a "precedent found" card in <90s.
2. Every precedent cites the closed ticket/page + approver (accountId) — permission-filtered via `asUser()`.
3. Rovo agent drafts a pre-vetted approval brief a human can send in one click.
4. `find_precedent` MCP tool answers "have we approved X before?" for AE/RevOps tooling.

## Scope (max 3)

1. **Precedent & Stall Card** (JSM/Jira issue panel) — flags requests stalled >48h; TWG traversal across team nodes, resolved issues, and Confluence policy pages ranks similar past decisions.
2. **Rovo Precedent & Handoff Agent** (`rovo:agent`+`rovo:skill`) — summarizes prior Security/Legal rulings, identifies owning SME, drafts approval brief. Human sends.
3. **Deal-Desk MCP Tool** (`rovo:mcp`) — `find_precedent(query, context)` for Claude Desktop / RevOps agents.

## Out

No Slack ingestion, no auto-approval, no contract parsing, no CRM integration, no Marketplace listing.

## User stories

- AE: "has Security ever approved custom EU data-retention terms? Show me the precedent."
- Deal-desk reviewer: "why is this stalled — and who resolved the same ask last time?"
- InfoSec lead: "get me the precedent + drafted brief, I'll approve."
- Ops: "surface requests stalled >48h across the queue."

## Demo path

Seed (6 historical Sec/Legal tickets + 2 policy pages + 1 stalled request) → open stalled ticket → Precedent Card ranks the matching resolved ticket + policy memo → agent drafts brief naming the original approver → human approves/send → MCP `find_precedent` returns same result.

## Key risk

JSM + Jira cross-product scopes and cold-start emptiness on judge's site — same dual-path rule applies; seeder is P0. Permission enforcement (`asUser`) is a demo moment: show a sales user *can't* see restricted Legal precedents.
