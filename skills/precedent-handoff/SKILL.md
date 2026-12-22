---
name: precedent-handoff
description: Workflow for stalled cross-team approval requests — detect the stall, rank precedents, and draft a human-sent handoff brief.
allowed-tools: find_precedent get_stall_signals
---

# Precedent & handoff playbook

Use this skill when a user asks why a JSM/Jira approval request is stalled,
whether a similar request was approved before, or asks for a handoff brief.

## Steps

1. Call `get_stall_signals` with the issue key. Report the deterministic
   signals verbatim (age, status category, labels). Do not reinterpret them.
2. Call `find_precedent` with the issue key (or a query when no issue exists).
   Prefer issueKey so ranking uses the request's own type, labels, and text.
3. Present precedents in confidence order. For each, show: key/title, kind
   (issue or policy page), confidence label, matched signals, and approver
   accountId when present. Include the source link when returned.
4. If drafting a brief, structure it as:
   - Request summary (one line)
   - Stall reason (from stall signals)
   - Precedents cited (key + confidence + approver)
   - Policy pages relied on
   - Suggested next step for the approver
   - Disclaimer: "Precedents are advisory; similar is not identical."
5. Stop. The human reviews and sends the brief. Never claim you sent it.

## Edge cases

- `degraded: true` or notes mentioning TWG/REST fallback: tell the user the
  result may be incomplete and suggest re-running after the corpus is seeded.
- Empty precedents: say no precedent was found; do not pad with guesses.
- Permission-filtered results: fewer precedents for restricted users is
  expected behavior, not an error. Mention it if the user seems surprised.
