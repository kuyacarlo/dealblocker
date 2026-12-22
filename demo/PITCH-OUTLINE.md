# PITCH-OUTLINE — DealBlocker Radar demo narration cues

**Status: READY FOR NARRATION** — Final silent cut exists at `demo/video/dealblocker-demo-v2.mp4` (`1920×1080`, H.264 `yuv420p`, 30 fps, `35.43s`, `1.83 MiB`, no audio track, gitignored per G5). User narrates; NO TTS.

## `v2` beat-by-beat cue map (`35.43s`, 1.0× real-time)

| Timestamp | Visual beat on screen | Suggested narration cue |
|---|---|---|
| `00:00.0 – 00:02.9` | Cold open: `MOBL-67` (`Exception: custom EU data-retention terms for Acme renewal`) + description + top of `Precedent & Stall Card` | "This Acme renewal is blocked waiting on an EU data-retention approval. Legal already answered this exact question last month." |
| `00:02.9 – 00:04.2` | Smooth scroll to `Precedent & Stall Card` header | *(brief breath / let the scroll land)* |
| `00:04.2 – 00:09.5` | `Precedent & Stall Card` — `Stalled — waiting on approver`, stall signals (`approval-pending`, `waiting-on-approver`), green `high confidence` `MOBL-61` EU DPA precedent + matched signals + `Approver: JC Santos` + `Open source`, plus `MOBL-66` & `MOBL-65` | "DealBlocker Radar flags the stall deterministically and ranks similar closed tickets — showing why they matched, the policy page, and the original approver, JC Santos." |
| `00:09.5 – 00:13.6` | Smooth scroll down to `MOBL-64`, `MOBL-63`, advisory disclaimer (`Precedents are advisory — similar is not identical`), `Ask the agent` + `Seed demo corpus` | "Every match is explicitly advisory — similar, never identical — and permission-filtered with `api.asUser()`. One click hands it to Rovo." |
| `00:13.6 – 00:17.6` | Rovo `Precedent & Handoff Agent` drawer open — live tool calls (`Read Skills for agents`, `Get stall signals`, `Find precedent`) | "The Rovo agent runs the same deterministic stall and precedent tools live." |
| `00:17.6 – 00:21.9` | Finished Rovo response (top): `Stall Signals` + `Precedents Found` citing `MOBL-61` (`Confidence: High`, `Original Approver: JC Santos`) | "It surfaces the stall signals and top high-confidence precedent right beside the ticket." |
| `00:21.9 – 00:28.4` | Smooth scroll to `Advisory Handoff Brief (Draft)` citing `MOBL-61`, `MOBL-66`, `MOBL-65`, `Approved by JC Santos`, policy page, suggested next step, and advisory disclaimer | "And drafts an advisory handoff brief naming the right approver. A human reviews and sends it." |
| `00:28.4 – 00:32.9` | Clean cut to resolved ticket `MOBL-61` (`Done`) showing green **`Not stalled`** badge + `Similar precedents (6)` + `Approver: JC Santos` | "Resolved tickets like MOBL-61 cleanly show Not stalled — zero false flags." |
| `00:32.9 – 00:35.4` | `DealBlocker Radar` logo endcard fade-in/out on `#0d0e12` | "DealBlocker Radar — Apps for Business Teams, built on Atlassian Forge." |

## Full-video narration notes (if expanding ≤3:00)

- Match on-screen strings verbatim: `Precedent & Stall Card`, `Stalled — waiting on approver`, `Not stalled`, `Precedents are advisory — similar is not identical`, `Advisory Handoff Brief (Draft)`, `Precedent & Handoff Agent`.
- Demo surface is Jira Software **`MOBL`** (`MOBL-67` stalled renewal + `MOBL-61` resolved EU DPA precedent; seeded corpus `MOBL-61..66`).
- Mention MCP (`rovo:mcp` exposing `find_precedent` and `get_stall_signals`) only as a declared Forge capability unless terminal footage is added.

## Auto-narrate warnings

- Do NOT say "identical precedent" — advisory "similar" is core to the product and an auto-fail if overstated.
- Do NOT claim the agent sends emails/comments automatically — human reviews and sends every brief.
- Do NOT claim `MOBL-67` was stalled `>48h` — its live stall signals on screen are `approval-pending` and `waiting-on-approver` labels (`Age: 0.3 hours`).
- Do NOT claim MCP live call footage exists in `v2`.
