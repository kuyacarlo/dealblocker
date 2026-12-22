---
name: "DealBlocker Radar"
description: "Crisp Daylight SaaS design system for DealBlocker Radar, a deterministic JSM approval precedent radar and advisory handoff brief workspace."
---

## Overview

DealBlocker Radar is built for JSM Deal Desk leads, RevOps triagers, and Engineering Managers who need to diagnose stalled enterprise approvals and route clean handoff briefs. Because the product relies on pure deterministic REST precedent ranking (zero LLM calls), the interface feels like modern, trustworthy enterprise software—crisp, bright, and effortless to scan.

The aesthetic follows a **Daylight SaaS Studio** language:
- **Cool alabaster-slate canvas** (`#F7F9FB`) separating pure white elevated cards (`#FFFFFF`) framed by clean `1px` borders (`#D8DDE6`).
- **Electric Cobalt (`#1D4ED8` / `#0037B0`)** for primary actions and active radar highlights, paired with **Sky-Blue (`#006398` / `#E0F2FE`)** for precedent match pills and deterministic telemetry.
- **Plus Jakarta Sans** for crisp, approachable SaaS hierarchy, paired with **JetBrains Mono** (`tabular-nums`) for Jira ticket keys (`MOBL-67`, `MOBL-61..66`), stall signals (`approval-pending`, `waiting-on-approver`), and REST confidence scores.

Default color mode: **Light**.

## Brand & Logo

All logo assets live in `assets/`.

| Asset | Use |
| --- | --- |
| `assets/logo.svg` | Primary squircle mark: cobalt gradient (`#2563EB` → `#1E3A8A`) squircle, white sonar arcs, forward approval-unblock node in `#38BDF8`. Vector source for all surfaces. |
| `assets/logo-icon.svg` | 512×512 app icon (same mark) referenced by the Forge manifest and module icons. |
| `assets/logo-icon.png` | 512×512 raster app icon for README and raster-only contexts. |

- **Lockup:** Pair the mark with a wordmark set in **Plus Jakarta Sans `800`**: `DealBlocker` in `#191C1E` (or `#F8FAFC` on dark) followed by `Radar` in `#0037B0`, `16px` gap at a `72px` mark. Keep the two-word lockup on one baseline.
- **Ground:** Use on light `#F7F9FB`/`#FFFFFF` surfaces. On dark surfaces use `inverse-surface` `#1E293B`; keep the cobalt gradient intact.
- **Clear space:** Keep at least 25% of the mark width of empty space on all sides; minimum digital mark size `24px`.
- **Don't:** Add military crosshairs, targeting reticles, HUD brackets, or glow rings around the mark; don't recolor the gradient, flatten the mark to a single blue, stretch the squircle, or animate the sonar arcs decoratively.

## Colors

The palette pairs a deep cobalt primary (`#0037B0` / `#1D4ED8`) with cool slate neutrals (`#F7F9FB` canvas, `#FFFFFF` card surfaces, `#191C1E` ink) and sky-blue precedent highlights (`#006398` / `#E0F2FE`).

- **Primary (`#0037B0`):** Deep cobalt for primary CTA buttons and high-emphasis actions.
- **Secondary (`#006398`):** Crisp ocean-sky accent for radar scan actions, precedent match pills, and interactive focus rings.
- **Surfaces (`#F7F9FB` → `#FFFFFF`):** Cool slate-tinted canvas with pure white elevated cards (`surface-container-lowest`) and subtle tonal wells (`surface-container-low`).
- **Functional Status:** Kept strictly separate from brand blues—crimson (`error`) for `Stalled — waiting on approver`, amber (`warning`) for `approval-pending` / `waiting-on-approver` signals, and emerald (`success`) for resolved `"Not stalled"` tickets.

```yaml
colors:
  primary: "#0037B0"
  on-primary: "#FFFFFF"
  primary-container: "#1D4ED8"
  on-primary-container: "#FFFFFF"
  secondary: "#006398"
  on-secondary: "#FFFFFF"
  secondary-container: "#E0F2FE"
  on-secondary-container: "#00476E"
  tertiary: "#434655"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#ECEEF0"
  on-tertiary-container: "#191C1E"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#991B1B"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  success: "#047857"
  on-success: "#FFFFFF"
  success-container: "#D1FAE5"
  on-success-container: "#065F46"
  background: "#F7F9FB"
  on-background: "#191C1E"
  surface: "#F7F9FB"
  surface-dim: "#D8DADC"
  surface-bright: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F2F4F6"
  surface-container: "#ECEEF0"
  surface-container-high: "#E6E8EA"
  surface-container-highest: "#E0E3E5"
  on-surface: "#191C1E"
  surface-variant: "#E2E8F0"
  on-surface-variant: "#434655"
  outline: "#747686"
  outline-variant: "#CBD5E1"
  inverse-surface: "#1E293B"
  inverse-on-surface: "#F8FAFC"
```

## Typography

A clean two-family SaaS hierarchy separates readable prose from structured Jira telemetry:
1. **Plus Jakarta Sans** handles display titles, card headlines, UI controls, and body copy with generous counters and balanced geometric proportions.
2. **JetBrains Mono** renders Jira ticket keys (`MOBL-67`, `MOBL-61..66`), stall signal slugs (`approval-pending`, `waiting-on-approver`), and deterministic REST confidence scores (`94%`) with `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
    fontFeature: "'tnum' 1"
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
    fontFeature: "'tnum' 1"
```

## Layout & Spacing

The workspace uses a **Fixed-Max-Width Grid (1280px)** on desktop (24px margins, 16px gutters) and a **Fluid Grid** on mobile (16px margins, 12px gutters). A strict **4px / 8px base scale** separates internal card padding (`16px`–`24px`) from section gaps (`32px`–`48px`).

- **Split Inspector:** Precedent & Stall Cards and Advisory Handoff Briefs sit side-by-side on desktop (`>= 1024px`) with balanced breathing room.
- **Tabular Alignment:** Ticket keys, REST confidence scores, and stall durations use `tabular-nums`.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

DealBlocker Radar uses **Clean Crisp SaaS Cards Over Cool Studio Ground**:
- **Studio Ground (`surface` `#F7F9FB`):** Calm light slate-tinted background.
- **Elevated Cards (`surface-container-lowest` `#FFFFFF`):** Crisp white cards with `1px` `outline-variant` (`#CBD5E1`) borders and subtle ambient shadow (`shadow-sm`).
- **Tonal Wells (`surface-container-low` `#F2F4F6`):** Used for Advisory Handoff Brief disclaimers and deterministic REST scoring notes inside cards.

## Shapes

Corners are **modern SaaS rounded**:
- **Buttons & Inputs:** `6px` (`rounded`)
- **Cards & Panels:** `8px` (`rounded-md`) to `12px` (`rounded-lg`)
- **Status & Score Pills:** `9999px` (`rounded-full`) for soft, scannable pills, and `4px` (`rounded-sm`) for monospace signal tags.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and responsive—reflecting deterministic REST scoring without theatrical AI loading states.
- **State Changes:** `100ms ease-out` for button hovers, card border highlights, and focus rings.
- **Surface Entry:** `200ms cubic-bezier(0.2, 0, 0, 1)` for opening an Advisory Handoff Brief or precedent breakdown.
- **Restraint:** Honor `prefers-reduced-motion`; never use decorative pulsing glows.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 140ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

Copy is **clear, forensic, and non-speculative**. Every claim cites a ticket key, approver, policy page, or deterministic score.

- **Tone of Voice:** Direct, helpful, auditable. Say `"Stalled — waiting on approver"` with explicit approver context (`JC Santos`) and policy citations (`Policy §4.2`).
- **Capitalisation:** Sentence case for headings, buttons, and labels (`"Advisory Handoff Brief (Draft)"`, `"Scan stalled approvals"`). Ticket keys (`MOBL-67`) and acronyms (`JSM`, `REST`) stay uppercase; stall signal slugs (`approval-pending`, `waiting-on-approver`) stay lowercase monospace.
- **Terminology:** Always use **Precedent**, **Stall signal**, **Deterministic score**, and **Advisory Handoff Brief (Draft)** with an explicit non-binding disclaimer.
- **Button Labels:** Verb + object (`"Generate handoff brief"`, `"Copy draft brief"`, `"Scan stalled approvals"`).

## Components

The live Forge panel uses Atlassian UI Kit 2 primitives; apply these token recipes to all custom surfaces, slide decks, demo endcards, and generated artifacts.

- **Button**
  - Primary: `primary` `#0037B0` fill, `on-primary` `#FFFFFF` label, `6px` radius, `label-lg`; hover `primary-container` `#1D4ED8`, `100ms ease-out`.
  - Secondary: `surface-container-lowest` fill, `1px` `outline-variant` `#CBD5E1` border, `on-surface` label; focus ring `secondary` `#006398`.
  - Tertiary: text-only `secondary` `#006398` label; icon buttons use `16px` icons with `8px` gap, never crosshairs.
- **Badge / Pill**
  - `badge-status`: `9999px` pill, `success-container`/`warning-container`/`error-container` fill with matching `on-*-container` text, `label-sm`; pairs with explicit label (`Stalled — waiting on approver`, `Not stalled`).
  - `badge-signal`: `4px` radius monospace `mono-sm` slug (`approval-pending`, `waiting-on-approver`) on `surface-container-low`.
  - `badge-score`: `9999px` deterministic REST score pill (`94%`), `mono-md` `tabular-nums`, `secondary-container` `#E0F2FE` fill with `on-secondary-container` `#00476E` text.
- **Card**
  - Precedent & Stall Card / Resolved Card: `surface-container-lowest` `#FFFFFF`, `1px` `outline-variant`, `8px`–`12px` radius, `shadow-sm`, `16px`–`24px` padding; ticket key and score in JetBrains Mono.
  - Advisory Handoff Brief (Draft): elevated card with a `surface-container-low` `#F2F4F6` disclaimer well carrying the non-binding notice and deterministic-score explanation.
  - Interactive precedent row: hover/focus `1px` `secondary` border in `100ms`, no lift transform.
- **Alert**
  - Deterministic REST notice: `surface-container-low` fill, `1px` `outline-variant`, `8px` radius, `secondary` icon; states that ranking is deterministic REST output, zero LLM calls.
  - Advisory disclaimer: tonal well inside the brief card; never omit from the draft brief.
  - Stall blocker alert: `warning-container` `#FEF3C7` / `on-warning-container` `#78350F` with `warning` icon and explicit signal slug.
  - Resolved confirmation: `success-container` `#D1FAE5` / `on-success-container` `#065F46` with `success` icon and `Not stalled` label.
- **Typography**
  - `typography-display`: `display-lg` / `headline-lg`, Plus Jakarta Sans `700`.
  - `typography-body`: `body-lg` / `body-md`, Plus Jakarta Sans `400`.
  - `typography-mono`: `mono-md` / `mono-sm`, JetBrains Mono `500` with `'tnum' 1` for ticket keys, signal slugs, scores, and timestamps.

## Do's and Don'ts

- **Do** pair every status color with a clear text label and/or icon (`Stalled — waiting on approver`, `Not stalled`, `approval-pending`).
- **Do** use `font-mono` with `tabular-nums` for all ticket keys (`MOBL-61`–`MOBL-67`), scores, and timestamps.
- **Do** keep the cobalt/sky brand blues strictly separate from semantic status colors and cite the ticket, approver, or policy source for every claim.
- **Do** keep the Advisory Handoff Brief labeled `(Draft)` with its explicit non-binding disclaimer.
- **Don't** use military crosshairs, targeting reticles, HUD brackets, or "AI sparkle" gradients around the logo or anywhere in the UI.
- **Don't** claim an agent auto-sends a brief or finds "identical" precedent—ranking is deterministic and advisory, and the human sends the brief.
- **Don't** omit the non-binding disclaimer on the Advisory Handoff Brief (Draft) or recolor/alter the logo gradient.
