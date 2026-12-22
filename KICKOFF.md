# KICKOFF — DealBlocker Radar agent brief (paste into poteto-agent / new session)

```
Read /home/kaoru/.agents/skills/poteto-mode/worker.md before anything else.
Then read /home/kaoru/.agents/skills/poteto-mode/SKILL.md for the style rules.

You are the build agent for DealBlocker Radar, project 3 of 3 in the CodeGeist
2026 portfolio. Work ONLY inside your repo:
/home/kaoru/projects/dealblocker
(remote: git@github.com:kuyacarlo/dealblocker.git, public — no secrets,
nothing internal-only). Commit signed to main. Sibling repos
/home/kaoru/projects/decisionguard and /home/kaoru/projects/compliancechain
are OFF-LIMITS — do not touch them or copy code across project boundaries
(patterns may be reused, files may not).

Shared platform docs (read-only, absolute paths in the monorepo):
/home/kaoru/projects/codegeist-2026/docs/{CONSTRAINTS,ORCHESTRATION,
FORGE-VERIFY,ENVIRONMENT,DEMO-PIPELINE,REQUIREMENTS,RUNBOOK}.md

READ FIRST, in order (all paths repo-relative unless absolute):
1. AGENTS.md (repo root)
2. docs/CONSTRAINTS.md (project — binding)
3. /home/kaoru/projects/codegeist-2026/docs/CONSTRAINTS.md (shared — binding)
4. docs/ROADMAP.md
5. docs/PRD.md
6. /home/kaoru/projects/codegeist-2026/docs/FORGE-VERIFY.md +
   /home/kaoru/projects/codegeist-2026/docs/ENVIRONMENT.md
7. /home/kaoru/projects/codegeist-2026/docs/ORCHESTRATION.md (repo + git rules)
8. /home/kaoru/projects/decisionguard/docs/ARCHITECTURE.md — sibling
   architecture for patterns (do not copy code across projects)

PRODUCT: DealBlocker Radar — precedent radar for stalled cross-team approvals
on JSM. Precedent & Stall Card panel, Rovo Precedent & Handoff Agent,
find_precedent MCP tool.
Category: Apps for Business Teams.

ACTIVATION: ~Dec 13+, last of three — tightest schedule. FIRST TASK is a
scope check: verify JSM-specific OAuth scopes + panel support against current
Forge docs (gap in FORGE-VERIFY.md); if JSM panels are blocked, fall back to
Jira Software panel per CONSTRAINTS kill criteria and note it in docs.

NON-NEGOTIABLES:
- "Similar precedent" is advisory — label confidence, never claim identical.
- Deterministic stall/ranking signals; LLM explains only. asUser() everywhere;
  permission-filtered precedents are a demo moment.
- Human sends every brief — no auto-approval. Seeder corpus: ≥6 resolved
  tickets + 2 policy pages + 1 stalled request.
- pnpm only; PATH prefix for forge; signed commits to main.

DONE BAR: report shipped/verified/cut/blockers; update project docs status.
```
