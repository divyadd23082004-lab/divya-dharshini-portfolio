---
name: "Divya Dharshini V — Data Science Portfolio"
description: "A refined, dark-first data-driven editorial design system with a light-mode variant, pairing Space Grotesk, Inter, and JetBrains Mono with midnight navy surfaces, electric teal, soft violet, and warm amber accents."
---

## Overview

This design system powers a single-page personal portfolio for **Divya Dharshini V**, an M.Sc. Data Science postgraduate targeting entry-level roles in Data Science, Data Analytics, AI/ML, Python Development, and Business Analytics.

- **Brand Personality:** Calm, precise, confident, and recruiter-friendly. It feels like a modern, high-craft analytics product rather than a generic developer template or neon "hacker" aesthetic.
- **Target Audience:** Data Science hiring managers, technical recruiters, analytics leads, and engineering teams evaluating early-career talent.
- **Visual Style:** **Data-Driven Editorial** — deep midnight navy surfaces (`#0B1220` / `#111A2E`) layered with subtle dot-grid textures, hairline 1px translucent borders, gentle glassmorphism (`backdrop-blur`), soft teal-to-violet ambient glows, and crisp tabular metrics. A full **light-mode variant** (`#F9F9FF` soft off-white ground, `#FFFFFF` cards) is supported via a navbar theme toggle.

## Colors

The palette is dark-first and engineered for high legibility and calm authority. User-specified brand hexes are preserved verbatim as named tokens alongside contrast-compliant light and dark semantic roles.

- **Electric Teal (`#2DD4BF`):** Primary interactive accent for CTAs, active nav underlines, section accent lines, and key highlights.
- **Soft Violet (`#8B5CF6`):** Secondary accent used sparingly in subtle ambient glows, portrait ring gradients, and data-pipeline motifs.
- **Warm Amber (`#F5B544`):** Metric and achievement highlight accent, reserved exclusively for key numbers, ranks, and performance metrics (e.g., `8.39 CGPA`, `R² 0.86`, `7th Rank`).
- **Midnight Navy (`#0B1220`) & Surface Navy (`#111A2E`):** Deep neutral canvas and elevated card surfaces in dark mode, paired with off-white (`#E6EAF2`) headings and muted slate (`#94A3B8`) body copy.

```yaml
colors:
  midnight-navy: "#0B1220"
  surface-navy: "#111A2E"
  electric-teal: "#2DD4BF"
  soft-violet: "#8B5CF6"
  warm-amber: "#F5B544"
  off-white: "#E6EAF2"
  muted-slate: "#94A3B8"
  light:
    primary: "#006B5F"
    on-primary: "#FFFFFF"
    primary-container: "#2DD4BF"
    on-primary-container: "#003731"
    secondary: "#6B38D4"
    on-secondary: "#FFFFFF"
    secondary-container: "#E9DDFF"
    on-secondary-container: "#23005C"
    tertiary: "#7F5700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEEDA"
    on-tertiary-container: "#432C00"
    background: "#F9F9FF"
    on-background: "#151B2A"
    surface: "#F9F9FF"
    surface-container-low: "#F1F3FF"
    surface-container: "#FFFFFF"
    surface-container-high: "#E9EDFF"
    on-surface: "#151B2A"
    on-surface-variant: "#404757"
    outline: "#6B7A76"
    outline-variant: "#DCE2F6"
  dark:
    primary: "#2DD4BF"
    on-primary: "#0B1220"
    primary-container: "#005047"
    on-primary-container: "#B5FFF1"
    secondary: "#8B5CF6"
    on-secondary: "#0F0F0F"
    secondary-container: "#3C0091"
    on-secondary-container: "#E9DDFF"
    tertiary: "#F5B544"
    on-tertiary: "#281900"
    tertiary-container: "#432C00"
    on-tertiary-container: "#FFDEAD"
    background: "#0B1220"
    on-background: "#E6EAF2"
    surface: "#0B1220"
    surface-container-low: "#0E1628"
    surface-container: "#111A2E"
    surface-container-high: "#19243D"
    on-surface: "#E6EAF2"
    on-surface-variant: "#94A3B8"
    outline: "#64748B"
    outline-variant: "#1E293B"
```

## Typography

A three-font editorial hierarchy balances geometric authority, comfortable reading, and technical precision:

- **Headings (`Space Grotesk`):** Bold geometric sans-serif with tight letter-spacing for the oversized hero name and numbered section titles.
- **Body (`Inter`):** Clean, legible sans-serif with generous line-height (`1.5`–`1.6`) for narratives, project descriptions, and UI labels.
- **Mono (`JetBrains Mono`):** Used for section eyebrow labels (`01 — ABOUT`), tabular metrics, skill tags, dates, and code-style badges.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.6px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Space Grotesk"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.4px
  label-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.8px
```

## Layout & Spacing

The portfolio uses a **Fixed-Max-Width 12-Column Grid** (`max-w-7xl`, ~1200px–1280px) on desktop with generous vertical breathing room between sections (`01` through `08`), collapsing cleanly to a single-column **Fluid Grid** on mobile (`390px`). A strict `8px` spacing scale keeps cards, grids, and section headers aligned.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section: 96px
```

## Elevation & Depth

Depth is achieved through **tonal surface stepping** (`#0B1220` ground → `#111A2E` cards), **hairline 1px translucent borders** (`rgba(255, 255, 255, 0.08)` in dark mode, `rgba(21, 27, 42, 0.08)` in light mode), and **subtle glassmorphism** (`backdrop-blur-md`) on the sticky navigation bar and floating hero data cards. Soft, low-opacity teal-to-violet radial glows sit behind key focal elements without overpowering text legibility.

## Shapes

Cards use generous, modern rounded corners (`16px`–`20px`) while interactive buttons, badges, and skill chips use crisp `8px`–`12px` or `full` pill radii.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion reinforces data precision: crisp, understated transitions using `transform` and `opacity`.

- **Section Entry:** Fade-and-rise (`300ms`, decelerating curve) on scroll intersection.
- **Hero Glow & Role Text:** Subtle ambient gradient drift and smooth role rotation (`Data Science • Data Analytics • AI/ML • Python`).
- **Project Cards:** Subtle lift (`-translate-y-1`), teal border highlight, and arrow shift on hover (`180ms`).
- **Availability Dot & Counters:** Pulsing teal indicator dot in the hero badge; tabular metric counters animate up on scroll; timeline line draws progressively.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  card-hover:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Precise, confident, outcome-oriented, and free of buzzwords. Quantify impact with real metrics (`8.39 CGPA`, `100,000+ records`, `R² 0.86`, `90%+ accuracy`, `7th Rank of 1,000+`).
- **Capitalisation:** Title Case for section headings and primary CTAs (`View Projects`, `Download Resume`); uppercase `JetBrains Mono` for numbered section eyebrows (`01 — ABOUT`, `02 — SKILLS`, etc.).
- **Numbers:** Always use `tabular-nums` on CGPA, rank, accuracy percentages, and record counts so metrics align cleanly.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
