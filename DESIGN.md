---
name: DOMINION SKY
description: Public Broadcast, Campaigns & Ecosystem Growth Hub for DOMINION and Hornbill AI Studio in Nagaland.
colors:
  forest-canopy: "#2E6F40"
  forest-canopy-deep: "#1B4728"
  brass-gold: "#B8965A"
  brass-gold-deep: "#7A5C29"
  soft-gold: "#E7C98F"
  terracotta-feast: "#B84A27"
  berry-rose: "#9D174D"
  deep-teal: "#0F766E"
  deep-teal-dark: "#115E59"
  sky-cerulean: "#0284C7"
  warm-cream: "#FAF7F2"
  ivory-paper: "#FFFDF9"
  sandstone-cream: "#F3ECE1"
  parchment-border: "#E5D9C5"
  espresso-ink: "#3D2314"
  espresso-deep: "#2A170D"
  cocoa-muted: "#6B4F3B"
typography:
  display:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "0em"
  body:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "0.05em"
rounded:
  pill: "9999px"
  control: "12px"
  card: "16px"
  billboard: "24px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.espresso-ink}"
    textColor: "{colors.warm-cream}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.espresso-deep}"
    textColor: "{colors.warm-cream}"
  button-billboard-cta:
    backgroundColor: "{colors.warm-cream}"
    textColor: "{colors.espresso-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
    height: "48px"
  button-whatsapp:
    backgroundColor: "{colors.warm-cream}"
    textColor: "{colors.forest-canopy}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 16px"
    height: "48px"
  button-filter-active:
    backgroundColor: "{colors.forest-canopy}"
    textColor: "{colors.ivory-paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "48px"
  button-filter-inactive:
    backgroundColor: "{colors.ivory-paper}"
    textColor: "{colors.espresso-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "48px"
  card-broadcast:
    backgroundColor: "{colors.ivory-paper}"
    textColor: "{colors.espresso-ink}"
    rounded: "{rounded.card}"
    padding: "20px"
  billboard-panel:
    backgroundColor: "{colors.terracotta-feast}"
    textColor: "{colors.ivory-paper}"
    rounded: "{rounded.billboard}"
    padding: "40px"
---

# Design System: DOMINION SKY

## Overview

**Creative North Star: "The Woven Billboard"**

DOMINION SKY is a warm, community-first public broadcast hub where Nagaland craft meets a bold, color-coded digital billboard stage. Rather than presenting announcements in a sterile feed, the interface pairs sun-warmed cream and espresso surfaces with vibrant venture-specific header bands and a tactile 3D perspective hero billboard patterned with an inline Naga-inspired geometric diamond weave.

The system is built for clarity, immediate scannability, and effortless sharing on mobile and desktop. Warm tonal layering separates the parent gateway strip, main header, and content cards without heavy chrome, while generous 48px+ touch targets and accessible WhatsApp share actions ensure every community member can act on a seasonal campaign in one tap.

This visual language explicitly rejects cold corporate SaaS dashboards, sterile pure-white/gray grids, and internal admin/operations clutter. Every surface remains public-facing, inviting, and unmistakably rooted in the DOMINION ecosystem.

**Key Characteristics:**
- **Warm Neutral Canvas:** Sunlit cream (`#FAF7F2`), ivory paper (`#FFFDF9`), and sandstone (`#F3ECE1`) anchored by deep espresso ink (`#3D2314`) and brass gold hairlines (`#B8965A`).
- **Venture Color-Coding:** Each public DOMINION venture owns a distinct, high-contrast header band and gradient (`#B84A27`, `#9D174D`, `#B8965A`, `#2E6F40`, `#0F766E`, `#0284C7`).
- **Tactile 3D Stage:** Pointer-tracked 3D tilt on the hero billboard (`1200px` perspective) and subtle 3D hover lift on cards (`1000px` perspective), with full `prefers-reduced-motion` support.
- **Naga Geometric Weave:** A lightweight inline SVG diamond weave (`< 2 KB`) overlays the hero billboard at 15% opacity as a signature cultural motif.
- **48px+ Touch Ergonomics:** All interactive buttons, filter pills, gateway links, and carousel controls enforce a `48px` minimum height.

## Colors

A warm, earthy neutral foundation paired with Forest Canopy (`#2E6F40`) as the primary system accent and six distinct venture colors for instant ecosystem recognition.

### Primary
- **Forest Canopy** (`#2E6F40`): Primary system accent used for active category filter pills, the official broadcast header badge, Compass/Megaphone iconography, and WhatsApp share button borders and text. Also serves as the venture accent for First Pick Cooperative.

### Secondary
- **Brass Gold** (`#B8965A`): Structural hairline accent (`30%`–`70%` opacity) for borders, gateway strip framing, and icon highlights; also serves as the venture accent for Dominion Events (`#8A6D3B` for pill text).
- **Soft Gold** (`#E7C98F`): High-contrast warm highlight used exclusively for division labels inside the dark Espresso Ink marquee ticker.
- **Terracotta Feast** (`#B84A27`): Venture accent and billboard gradient start (to `#7C2D12`) for Tribal Harvest Catering.
- **Berry Rose** (`#9D174D`): Venture accent and billboard gradient start (to `#6B1137`) for Feavi Creations.
- **Deep Teal** (`#0F766E`): Venture accent and billboard gradient start (to `#115E59`) for Thrift & Credit.
- **Sky Cerulean** (`#0284C7`): Venture accent and billboard gradient start (to `#075985`) for Hornbill AI 3D Map.

### Neutral
- **Warm Cream** (`#FAF7F2`): Primary page canvas (`--sky-bg`), gateway button background, and light text on dark Espresso surfaces.
- **Ivory Paper** (`#FFFDF9`): Elevated card surface (`--sky-card`), main header, and footer background.
- **Sandstone Cream** (`#F3ECE1`): Secondary strip background (`--sky-accent-cream`), domain badge fill, and hover state surface.
- **Parchment Border** (`#E5D9C5`): Base neutral divider token (`--sky-border`).
- **Espresso Ink** (`#3D2314`): Primary body and heading ink (`--sky-ink`), live ticker background, and primary card CTA button background.
- **Espresso Deep** (`#2A170D`): Hover state for dark Espresso CTA buttons.
- **Cocoa Muted** (`#6B4F3B`): Secondary muted text token (`--sky-muted`), complemented by Espresso Ink at `80%` opacity for body summaries.

### Named Rules
**The Warm Canvas Rule.** Never use pure `#FFFFFF` as the page background or pure `#000000` for text. Always anchor surfaces on Warm Cream (`#FAF7F2`) and Ivory Paper (`#FFFDF9`) with Espresso Ink (`#3D2314`) typography.

**The Venture Color-Coding Rule.** Venture accents belong on billboard hero gradients, card header bands, and directional arrow icons—never as full-page backgrounds or body text.

## Typography

**Display Font:** System Sans-Serif (`ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
**Body Font:** System Sans-Serif (`ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)

**Character:** Crisp, zero-latency native sans-serif typography with antialiased rendering. Tight display tracking and bold-to-extrabold weights give billboard headlines authority while keeping page weight at zero external font requests.

### Hierarchy
- **Display** (`700` bold / `800` extrabold on hero, `1.875rem`–`2.25rem` / `30px`–`36px`, line-height `1.15`, tracking `-0.025em`): Main `DOMINION SKY` page title and hero billboard slide headline.
- **Headline** (`700` bold, `1.25rem`–`1.5rem` / `20px`–`24px`, line-height `1.25`, tracking `-0.02em`): Section headings (`Official Broadcasts & Campaigns`, `DOMINION Ecosystem Growth Hub`).
- **Title** (`700` bold, `1rem`–`1.125rem` / `16px`–`18px`, line-height `1.35`): Individual broadcast card titles (`18px`) and ecosystem venture names (`16px`).
- **Body** (`400` regular, `0.875rem`–`1rem` / `14px`–`16px`, line-height `1.625`): Header subtitle, broadcast summaries, and venture taglines; constrained to `max-w-2xl` / `max-w-3xl` in hero and header contexts for comfortable reading.
- **Label** (`600` semibold–`700` bold, `0.6875rem`–`0.75rem` / `11px`–`12px`, tracking `0.025em`–`0.05em`, uppercase for badges/bands): Ticker items, division/category bands, domain pills, filter chips, and action buttons.

### Named Rules
**The Zero-Font-Bloat Rule.** Rely on the native system sans-serif stack with `antialiased` smoothing rather than loading external webfont bundles, preserving instant first-paint performance on mobile networks.

## Layout

The page follows a single-column vertical editorial flow inside a centered `max-w-6xl` (`1152px`) container with `16px` (`px-4`) horizontal padding on mobile and `24px` (`sm:px-6`) on tablet and desktop.

- **Section Rhythm:** Major sections inside `<main>` are separated by `48px` (`space-y-12`) vertical spacing with `32px` (`py-8`) outer vertical padding.
- **Broadcast Grid:** Responsive 1-column mobile, 2-column desktop (`grid-cols-1 md:grid-cols-2`) with `20px` (`gap-5`) gutters.
- **Ecosystem Venture Grid:** Responsive 1-column mobile, 2-column tablet, 3-column desktop (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) with `20px` (`gap-5`) gutters.
- **Filter Bar Layout:** `2-column` grid on mobile (`grid-cols-2`) transitioning to a wrapping flex row on `640px+` (`sm:flex sm:flex-wrap`) with `8px` (`gap-2`) spacing.
- **Touch Target Floor:** Every interactive link, button, filter pill, and slide dot enforces a `48px` minimum height (`min-h-[48px]`).

## Elevation & Depth

DOMINION SKY uses **Tonal & Tactile 3D** depth: warm layered surfaces (`#FAF7F2` canvas, `#F3ECE1` gateway strip, `#FFFDF9` cards) separated by translucent Brass Gold hairlines at rest, paired with espresso-tinted shadows and 3D perspective transforms on the billboard stage and interactive cards.

### Shadow Vocabulary
- **Billboard Stage** (`box-shadow: 0 24px 48px -16px rgba(61, 35, 20, 0.28), 0 8px 20px -6px rgba(61, 35, 20, 0.18)`): Deep warm-espresso ambient shadow anchoring the 3D perspective hero panel (`perspective: 1200px`).
- **Card 3D Hover Lift** (`box-shadow: 0 18px 32px -12px rgba(61, 35, 20, 0.2)`): Applied when hovering `.sky-card-perspective` alongside `translateY(-4px) rotateX(2.5deg)` (`220ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Card Rest** (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`): Subtle hairline lift (`shadow-xs`) on ivory cards at rest.
- **Billboard CTA** (`box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`): Crisp `shadow-md` lift separating the primary cream CTA from the textured gradient backdrop.

### Named Rules
**The Espresso Shadow Rule.** Tinted shadows use Espresso Ink (`rgba(61, 35, 20, ...)`) rather than cool slate or pure black, keeping elevated elements warm and cohesive with the cream canvas.

## Shapes

Generous, friendly rounded corners scale proportionally with container size, paired with subtle translucent borders and a geometric Naga-inspired weave motif:

- **Billboard Hero Panel:** Extra-large rounded corners (`24px` / `rounded-3xl`) framed by a `1px` `rgba(255, 255, 255, 0.25)` border.
- **Broadcast & Venture Cards:** Medium-large rounded corners (`16px` / `rounded-2xl`) framed by a `1px` Brass Gold border at `45%` opacity (`border-[#B8965A]/45`) with `overflow-hidden` to clip the full-bleed color-coded header band cleanly.
- **Buttons, Filter Pills & Controls:** Soft rounded rectangles (`12px` / `rounded-xl`).
- **Status Badges & Slide Dots:** Full capsule pills (`9999px` / `rounded-full`).
- **Naga Geometric Weave:** A repeating `48x48` inline SVG diamond-and-center-dot pattern (`#naga-weave`) rendered across the hero billboard at `15%` opacity.

## Components

Components feel **tactile, generous, and community-ready**—combining `48px+` touch targets, soft `12–24px` radii, and bold color-coded venture headers.

### Buttons
- **Shape:** Soft rounded rectangle (`12px` radius) with `48px` minimum height.
- **Primary (Broadcast Card CTA):** Espresso Ink (`#3D2314`) fill, Warm Cream (`#FAF7F2`) bold text (`12px`), `10px 16px` padding, with a Brass Gold (`#B8965A`) external-link icon. Transitions to Espresso Deep (`#2A170D`) on hover.
- **Billboard Primary CTA:** Warm Cream (`#FAF7F2`) fill, Espresso Ink (`#3D2314`) extrabold text (`12px`–`14px`), `10px 20px` padding, `shadow-md`. Transitions to pure white on hover.
- **WhatsApp Share (Broadcast Card):** Warm Cream (`#FAF7F2`) fill, `1px` Forest Canopy border at `45%` opacity, Forest Canopy (`#2E6F40`) bold text and icon. Transitions to Sandstone Cream (`#F3ECE1`) on hover.
- **Billboard Translucent Controls:** `48x48px` square-rounded (`12px`) glass buttons (`rgba(255, 255, 255, 0.15)` fill, `30%` white border, white icon), brightening to `25%` white on hover.

### Chips
- **Category Filter Pills (`All`, `Broadcast`, `Campaign`, `Ecosystem`):** `48px` minimum height, `12px` radius, `8px 16px` padding, bold `12px`–`14px` text.
- **Active State:** Forest Canopy (`#2E6F40`) fill, white text, Forest Canopy border.
- **Inactive State:** Ivory Paper (`#FFFDF9`) fill, Espresso Ink (`#3D2314`) text, Brass Gold (`#B8965A`) border at `50%` opacity; shifts to Sandstone Cream (`#F3ECE1`) on hover.

### Cards / Containers
- **Corner Style:** `16px` radius (`rounded-2xl`) with `overflow-hidden`.
- **Background:** Ivory Paper (`#FFFDF9`).
- **Shadow Strategy:** `shadow-xs` at rest, lifting `4px` with `2.5deg` X-tilt and `card-hover-3d` espresso shadow on hover.
- **Border:** `1px` solid Brass Gold at `45%` opacity.
- **Internal Padding:** Full-bleed color-coded header band (`12px 20px` on broadcast cards; `10px 16px` on venture cards) above a `20px` (`p-5`) padded body.

### Navigation
- **Live Scrolling Billboard Ticker:** Full-bleed Espresso Ink (`#3D2314`) top bar with Soft Gold (`#E7C98F`) uppercase division names, Warm Cream titles, and Brass Gold `✦` separators; scrolls continuously (`34s linear infinite`) and pauses on hover, focus, or active press.
- **Parent Gateway Strip:** Sandstone Cream (`#F3ECE1`) bar housing a prominent `48px`-tall Warm Cream pill-card backlink to `hornbillaistudio.in`, mirrored in the Ivory Paper footer.

### 3D Perspective Digital Billboard Hero
A `24px`-rounded full-width stage (`perspective: 1200px`) displaying the active venture's gradient, the inline Naga geometric weave, glassmorphic division/category badge, extrabold headline, dual CTAs (Venture CTA + WhatsApp Share), 48px+ Play/Pause/Prev/Next controls, and expanding pill slide indicator dots (`w-8` active vs `w-2.5` inactive). Tracks pointer position on desktop (`rotateX`/`rotateY`) and floats gently on coarse-pointer touch devices (`7s ease-in-out infinite`).

## Do's and Don'ts

### Do:
- **Do** enforce `min-h-[48px]` on every interactive button, filter chip, carousel control, and gateway link.
- **Do** respect `prefers-reduced-motion: reduce` by disabling `.sky-marquee-track` and `.sky-billboard-panel` keyframe animations and reducing card hover lift to `-2px`.
- **Do** preserve **The Warm Canvas Rule** (`#FAF7F2` / `#FFFDF9` / `#F3ECE1`) and **The Venture Color-Coding Rule** so every venture remains visually distinct at a glance.
- **Do** keep public copy free of internal governance IDs, safety-gate jargon, or links to internal operations (`hq.hornbillaistudio.in`).

### Don't:
- **Don't** introduce cold gray/pure-white SaaS dashboard grids, multi-panel admin sidebars, or dense data tables.
- **Don't** use pure black (`#000000`) shadows or text—always use Espresso Ink (`#3D2314` / `rgba(61, 35, 20, ...)`).
- **Don't** load external webfont packages or heavy hero image assets (`>= 300 KB`) that violate the static ₹0-cost performance budget; rely on CSS gradients, inline SVG patterns, and system typography.
