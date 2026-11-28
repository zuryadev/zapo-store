---
name: Zapo Store
description: Project-ready robotics kits in a violet glass storefront, with a separate daylight operations desk.
colors:
  near-black-violet: "#090612"
  neon-violet: "#a855f7"
  electric-fuchsia: "#e879f9"
  soft-lavender: "#d8b4fe"
  ink-white: "#f7f3ff"
  muted-lilac: "#cdbfe6"
  glass-border: "rgba(216, 180, 254, 0.26)"
  glass-fill: "rgba(255, 255, 255, 0.075)"
  admin-canvas: "#f3f5f9"
  admin-ink: "#172033"
  admin-muted: "#5d6b82"
  admin-line: "#dfe4ec"
  admin-accent: "#4338ca"
  admin-sidebar: "#131b2d"
typography:
  display:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "clamp(4rem, 19vw, 10rem)"
    fontWeight: 700
    lineHeight: 0.86
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Unbounded, sans-serif"
    fontSize: "clamp(1.15rem, 2.2vw, 1.45rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.04em"
  body:
    fontFamily: "Sora, system-ui, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "-0.01em"
  admin:
    fontFamily: "ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "7px"
  md: "11px"
  lg: "18px"
  xl: "22px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "18px"
  lg: "28px"
  xl: "52px"
components:
  button-primary:
    backgroundColor: "{colors.neon-violet}"
    textColor: "{colors.ink-white}"
    rounded: "{rounded.md}"
    padding: "0 18px"
  button-ghost:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink-white}"
    rounded: "{rounded.md}"
    padding: "0 18px"
  glass-card:
    backgroundColor: "{colors.glass-fill}"
    textColor: "{colors.ink-white}"
    rounded: "{rounded.lg}"
    padding: "18px 20px"
    backdropFilter: "blur(24px) saturate(165%)"
  input:
    backgroundColor: "{colors.near-black-violet}"
    textColor: "{colors.ink-white}"
    rounded: "{rounded.md}"
    padding: "10px 13px"
  chip:
    backgroundColor: "rgba(168, 85, 247, 0.12)"
    textColor: "#e9d5ff"
    rounded: "{rounded.pill}"
    padding: "5px 10px"
  admin-button:
    backgroundColor: "{colors.admin-accent}"
    textColor: "#ffffff"
    rounded: "{rounded.sm}"
    padding: "0 14px"
---

# Design System: Zapo Store

## Overview

**Creative North Star: "The Neon Workbench"**

The storefront is a workbench under violet light: finished robot projects float behind layered liquid glass, and the company name is architecture rather than decoration. The first viewport belongs to that name alone, with a legible blurred echo fitted behind it. The short line, one featured build and the compact kit cards are revealed below the fold. Depth lives in a details overlay, never in a long page. The visitor is choosing an outcome, not assembling a parts list.

There are two visual worlds with one product truth. The shopper world is near-black violet, frosted lavender glass, hairline luminous edges and magenta-violet rim light used as depth. The owner's back office is a daylight operations desk: cool white, ink navy, slate navigation, one indigo action colour. The admin deliberately does not inherit the storefront theme — legibility and scanability outrank expression there.

Imagery is authored circuit-derived SVG geometry for each kit, not photography; product visuals are replaceable demonstration assets. Motion is restrained: short lifts on hover, no looping decoration.

**Key Characteristics:**
- Oversized two-line wordmark that owns the first viewport, with a fitted blurred echo of the same name behind it.
- Layered liquid-glass panels with specular highlights, hairline violet borders and floating shadows.
- A transparent floating navigation row instead of a full-width bar.
- Compact cards that open a modal with the full component list.
- A separate, high-density, unthemed admin system.
- Mobile-first breakpoints that collapse grids without changing hierarchy.

## Colors

### Primary
- **Neon Violet** (`#a855f7`): Primary action fills, focused inputs, sensor glows and the featured panel's aura. It signals "act here", not "decorate here".
- **Near-Black Violet** (`#090612`): The ground everything floats on. Radial violet and fuchsia washes carry atmosphere without a hero image.

### Secondary
- **Electric Fuchsia** (`#e879f9`): Rim highlights inside the authored kit diagrams and small sensor accents.
- **Soft Lavender** (`#d8b4fe`): Hairline borders, focus rings and secondary text tint on dark surfaces.

### Tertiary
- **Muted Lilac** (`#cdbfe6`): All body copy on glass. It is tinted from the violet hue, never neutral gray.
- **Ink White** (`#f7f3ff`): Headings and primary text; the highest-contrast foreground on dark glass.

### Neutral (admin world)
- **Admin Canvas** (`#f3f5f9`), **Admin Ink** (`#172033`), **Admin Muted** (`#5d6b82`), **Admin Line** (`#dfe4ec`): The back-office page, text, secondary copy and 1px table borders.
- **Admin Accent** (`#4338ca`): Buttons, active navigation and charts. **Admin Sidebar** (`#131b2d`): Permanent navigation ground on desktop.

**The Two World Rule.** Storefront colour is scoped to `.site`; admin colour to `.admin`. Browser surfaces (selection, focus rings, scrollbars, placeholders) are themed inside those scopes, never globally.

## Typography

**Display Font:** Unbounded (with sans-serif fallback)
**Body Font:** Sora (with system-ui fallback)
**Admin Font:** system UI sans — one family, no display pairing.

**Character:** Unbounded is geometric and wide, giving the wordmark architectural weight. Sora handles everything else with quiet, readable regularity. The admin uses only a tuned system sans because familiarity is a feature in a tool.

### Hierarchy
- **Display** (700, `clamp(4rem, 19vw, 10rem)`, 0.86): The Zapo Store wordmark only.
- **Title** (600, `clamp(1.15rem, 2.2vw, 1.45rem)`, 1.2): Section headings and card names.
- **Body** (400, `0.86rem`, 1.65): Descriptions, form values, table content. Body copy stays short and measures roughly 65–75ch.
- **Label** (500, `0.76rem`, uppercase labels use `0.12em` positive tracking): Form labels and meta annotations.
- **Admin** (400/650, `14px`, 1.5): All back-office type; tables use tabular numerals.

**The Tracking Floor Rule.** Display tracking never goes tighter than `-0.04em`. Below that, the geometric face loses separation at mobile sizes.

## Layout

A single `min(1180px, 100% - 48px)` container holds the storefront; gutters tighten to `100% - 32px` at 600px. A 60px transparent nav row is fixed 12px below the viewport top and overlays the page, so it never reserves a blank strip; content pages use a 72px inset and the welcome page starts at the true top. The home sequence is fixed: a full-height name-only welcome, then a short line, one wide featured panel and the compact kit grid. At 900px the featured panel and two-column layouts stack; the kit grid drops from three columns to two, then to one at 600px. Spacing rhythm is 8 / 12 / 18 / 28 / 52px, with more space above a heading than below it.

The admin uses a 228px fixed sidebar plus a 62px sticky topbar on desktop. At 760px the sidebar becomes a horizontally scrollable nav strip. Tables scroll horizontally rather than reflowing, and keep a sticky head.

**The Welcome Rule.** The first viewport at 1440×900 and 390×844 contains only the company name. Supporting copy and kits are revealed below it; depth belongs in the modal.

## Motion

**The Arrival Sequence.** The wordmark is the one authored moment: its two lines settle from blur and a small rise with confident ease-out, while the fitted blurred name behind it resolves at the same time. As the first viewport scrolls away, a single rAF-throttled `--scroll-progress` (0 to 1 over the hero height) drives a continuous shrink-and-drift: the wordmark scales to 0.8, rises slightly and softens to blur while the ghost name drifts up faster and fades. The lower section rises from 58px and fades in on that same progress, then the featured panel enters from the left, page panels rise and kit cards unfurl with blur and a capped 80ms stagger; each element reveals once over 880ms with an exponential ease-out. Anchor scrolling is smooth. Hover feedback stays short and directional: nav pills lift, cards gain depth, inputs brighten, buttons slide a light sweep and specs rise a few pixels. Scroll reveals observe once per route and leave content visible when scripting fails. Reduced motion keeps every element visible and removes spatial movement while preserving state feedback.

## Elevation & Depth

Depth is a hybrid: layered liquid glass and hairline luminous borders do the structural work; shadows are soft, offset and always directional. A zero-offset coloured halo is decoration and is avoided for surfaces.

### Shadow Vocabulary
- **Glass panel** (`0 22px 60px rgba(0, 0, 0, 0.42)`, inset `0 1px 0 rgba(255, 255, 255, 0.16)`, inset `0 -1px 0 rgba(216, 180, 254, 0.08)`): Resting state for every liquid-glass container.
- **Primary button** (`0 10px 26px rgba(124, 58, 237, 0.34)`): The one action on a screen that is allowed to glow.
- **Modal** (`0 26px 68px rgba(0, 0, 0, 0.48)`): Details overlay above a blurred backdrop.
- **Admin card** (`0 1px 3px rgba(16, 24, 40, 0.04)`): Almost flat; the back office does not use decorative depth.

**The State-Lift Rule.** Panels and controls lift by 1–5px on hover; nothing moves at rest.

## Shapes

Storefront containers are generously rounded: 18px glass panels, 22px nav and dialog, 999px pills. Controls and inputs use 11px. Every panel has a 1px violet-tinted border, a one-pixel inset highlight at the top edge and layered radial light in the fill. The signature geometry is a restrained circuit trace — visible in the kit diagrams and the hero grid, never as a badge or emblem. Admin shapes are tighter: 10px cards, 7px controls, 999px status chips, square table corners.

## Components

### Buttons
- **Shape:** 11px radius, 44px minimum height, `0 18px` padding.
- **Primary:** violet gradient (`#a855f7` → `#7c3aed`) with white text and a 1px translucent white border; used once per decision.
- **Hover / Focus:** 2px lift with a light sweep across the gradient; 2px soft-lavender focus ring at 3px offset.
- **Ghost:** translucent white fill, violet-tinted border; for secondary routes.

### Chips and Tags
- **Demo tag:** 6px luminous dot plus "Demonstration kit" on translucent violet, 999px radius. Every catalogue figure carries this mark.
- **Status pill:** tone-mapped (success green, warning amber, danger red) in both worlds; admin uses the same vocabulary with squarelier density.

### Cards / Containers
- **Corner Style:** 18px for glass, 22px for nav and dialog, 10px for admin.
- **Background:** layered white-on-violet translucency with two soft radial lights; 1px hairline border; top-edge inset highlight; 24px blur with 165% saturation.
- **Internal Padding:** 18–20px on kit cards, 24px+ on detail panels.
- **Interaction:** whole card is a button; the modal carries the full component list.

### Inputs / Fields
- **Style:** near-black fill, 1px lavender border, 11px radius, 44px minimum height.
- **Focus:** violet border plus a 3px soft glow; disabled fields become dashed and muted.
- **Fixed values:** email and phone render as dashed read-only rows, not editable inputs.
- **Pincode autofill:** a valid Kerala PIN quietly fills city and district from the postal lookup, with a local prefix fallback and a status line that invites manual correction.

### Navigation
- **Style:** fixed transparent row with a light 18px backdrop blur and no fill, border or shadow; pill-shaped active state, icon-only profile and logout controls at the right.
- **Scroll:** hidden on entry; reveals on upward scroll and hides on downward scroll; stays visible while the mobile menu is open.
- **Mobile:** links collapse into a rounded inset glass panel; the icon row stays reachable.
- **Admin:** dense icon-plus-label nav; active item is a solid indigo row.

### Signature: Kit Diagram
Authored SVG per kit — chassis, wheels, board and sensors drawn in violet linework on a deep ground with a floor glow. It is technical and honest: a diagram, not a fabricated photograph.

## Do's and Don'ts

### Do:
- **Do** scope every violet browser surface to `.site` and every neutral one to `.admin`.
- **Do** keep the first viewport to the company name and reveal supporting content on scroll.
- **Do** keep body and placeholder text at 4.5:1 or better; placeholders use `#bcaad8`.
- **Do** use authored SVG icons for controls, including the quantity stepper.
- **Do** keep the featured action explicit: "View & buy kit".
- **Do** label demonstration prices and contents until the owner supplies verified data.

### Don't:
- **Don't** tighten display tracking past `-0.04em`.
- **Don't** give the admin panel the glass theme, purple selection colour or violet scrollbars.
- **Don't** put long copy or a parts grid in the welcome viewport; details belong in the dialog.
- **Don't** repeat an identical entrance on every section; the wordmark arrives, the rest is revealed.
- **Don't** use Unicode glyphs as control icons where an authored SVG is available.
