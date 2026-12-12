---
name: "PulseBridge AI Spatial"
description: "Cyber-brutalist luxury meets Apple VisionOS spatial glassmorphism for cross-department AI handoff routing."
---

## Overview

PulseBridge AI Spatial blends cyber-brutalist precision with VisionOS-inspired translucent depth. Built for high-velocity operations, engineering, sales, finance, and HR leads, the interface feels like an active 3D command cockpit suspended over a deep midnight obsidian void (`#05080C`). Frosted glass panes (`blur(32px)`), razor-sharp 1px luminous borders, and kinetic neon accents communicate urgency, AI synthesis clarity, and tactile spatial responsiveness without visual clutter.

## Colors

The palette anchors on a deep midnight obsidian void (`#05080C`) paired with four luminous cyber-kinetic accents: hyper neon lime (`#93FF33`), bioluminescent cyan (`#00FFCC`), neon coral (`#FF3366`), and amber gold (`#FFB800`).

- **Obsidian (`#05080C`):** Primary spatial void background.
- **Hyper Neon Lime (`#93FF33`):** Primary interactive accent, active routing pulses, and primary CTA glow.
- **Bioluminescent Cyan (`#00FFCC`):** Secondary AI synthesis signal, spatial node links, and completion meters.
- **Neon Coral (`#FF3366`):** Critical escalation and urgent SLA breach indicators.
- **Amber Gold (`#FFB800`):** Warning capsules for missing information and pending blockers.
- **Surfaces & Text:** Translucent obsidian-slate glass tiers paired with crisp off-white (`#EEF1F7`) and muted cool slate (`#A8ABB1`) text for effortless dark-mode legibility.

```yaml
colors:
  obsidian: "#05080C"
  neon-lime: "#93FF33"
  bioluminescent-cyan: "#00FFCC"
  neon-coral: "#FF3366"
  amber-gold: "#FFB800"
  primary: "#93FF33"
  on-primary: "#0C2000"
  primary-container: "#193800"
  on-primary-container: "#D0FFA6"
  secondary: "#00FFCC"
  on-secondary: "#002118"
  secondary-container: "#00382B"
  on-secondary-container: "#BAFFE5"
  tertiary: "#FF3366"
  on-tertiary: "#05080C"
  warning: "#FFB800"
  on-warning: "#271900"
  warning-container: "#412D00"
  on-warning-container: "#FFDEA8"
  error: "#FF3366"
  on-error: "#05080C"
  error-container: "#400011"
  on-error-container: "#FFD9DC"
  surface: "#05080C"
  on-surface: "#EEF1F7"
  surface-container-low: "#0B1017"
  surface-container: "#111722"
  surface-container-high: "#18202E"
  on-surface-variant: "#A8ABB1"
  outline: "#43474C"
  outline-variant: "#2D3136"
```

## Typography

Geometric display authority meets technical monospace precision. **Space Grotesk** (substituting for Clash Display on Google Fonts) drives bold geometric headings and KPI numerals with tight tracking. **Instrument Sans** delivers crisp, highly legible off-white body copy. **Geist Mono** powers cyber monospace tags, department flow breadcrumbs, SLA countdowns, and telemetry labels with tabular numerals.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.25px
  title-md:
    fontFamily: "Space Grotesk"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 19px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "Geist Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.6px
```

## Layout & Spacing

The desktop workspace uses a full-bleed fluid spatial canvas (`max-w-[1600px]` centered) with a floating top navigation bar, a 4-column holographic KPI strip, a compact interactive 3D spatial preview bar/module, and a 40% / 60% two-pane glass workspace (Left Handoff Feed + Right AI Synthesis Inspector). Below `lg`, panes stack cleanly into a single-column flow. All spacing follows a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 24px
  page-margin: 24px
```

## Elevation & Depth

Spatial depth is achieved through layered translucent glass panels (`backdrop-filter: blur(32px)`), 1px luminous neon-lime/cyan gradient hairlines, subtle inner specular highlights, and an interactive 3D WebGL background + node preview stage. Active cards lift forward in Z-space with a soft neon-lime or cyan outer glow; inactive panes recede into darker smoked obsidian glass.

## Shapes

Architectural cyber-brutalist geometry with VisionOS softness: large glass workspace panes use `24px` (`xl`) radii, handoff and KPI cards use `16px` (`lg`) radii, interactive buttons and capsules use `12px` (`md`) or `full` pill radii, and inner progress bars or checkboxes use `4px` (`sm`) to `8px` (`DEFAULT`) radii.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel kinetic, tactile, and immediate. Hovering handoff cards triggers a subtle 3D perspective tilt tracking cursor coordinates. Buttons, tabs, and checkboxes respond in `120ms` with crisp glow transitions, while panel transitions and AI synthesis updates ease in over `240ms`. Ambient 3D glass ribbons and workflow nodes drift continuously at low angular velocity without distracting from text legibility.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  tilt-follow:
    duration: 180ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

Concise, high-signal operational telemetry. Labels are scannable and action-oriented (`Re-Analyze with AI`, `Escalate Blocker`, `Dispatch Tasks`, `+ New Handoff`, `Load Demo Data`). Urgency tags and department flows use uppercase monospace (`CRITICAL`, `HIGH`, `SALES -> ENG -> OPS`). Numbers and SLA timers always use `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
