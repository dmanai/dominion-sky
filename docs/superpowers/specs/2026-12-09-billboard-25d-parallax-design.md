# Design Doc: 3-Layer Scroll-Driven 2.5D Hero Showcase

**Date:** 2026-12-09
**Target:** `C:\Users\USER\antigravity\dominion-sky` (`sky.hornbillaistudio.in`)
**Approach:** Approach A — In-Stage 3-Layer 2.5D Parallax Billboard (Pure CSS + Inline SVG, `0 KB` raster)

## Intent & Goals
Upgrade the existing 3D Digital Billboard stage in `src/App.tsx` into a true 3-plane (`z-scene`, `z-mid`, `z-near`) scroll-driven and pointer-parallax 2.5D showcase while preserving:
- **The Woven Billboard** palette (`#FAF7F2`, `#FFFDF9`, `#F3ECE1`, `#3D2314`, `#B8965A`, `#2E6F40`, and all 6 venture color themes)
- **Zero raster bloat** (`0 KB` images; `< 300 KB` ceiling effortlessly met) and zero external webfonts
- **48px+ touch targets** (`min-h-[48px]`) on all CTAs, carousel controls, and slide indicator dots
- **Full `prefers-reduced-motion` fallbacks** disabling scroll/pointer/float motion while preserving state transitions

## Architecture (3 Depth Planes)
1. **`z-scene` (Far Plane):** Venture gradient + warm radial glow with `8%` overscan, slow scroll drift (`±10px`) and subtle pointer shift (`0.2x`).
2. **`z-mid` (Midground Plane):** Inline Naga geometric diamond weave (`#naga-weave`, `< 2 KB`) drifting at `0.55x` scroll/pointer speed, with slide metadata, headline, and summary sandwiched above it.
3. **`z-near` (Near-Lens Framing Plane):** Edge-bled inline SVG Naga diamond/chevron corner silhouettes (`pointer-events: none`) drifting `2.2x` faster on scroll with opposing pointer parallax (`-14px`/`-10px`).

## Non-Goals
- No `GEMINI_API_KEY` runtime calls, no Supabase/backend calls, no internal governance jargon, and no full-page fixed scroll-jacking that hides the Parent Gateway strip.
