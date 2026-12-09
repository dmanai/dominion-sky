# Implementation Plan: 3-Layer 2.5D Hero Showcase

1. **Extract & Upgrade Hero Component (`src/components/BillboardHero.tsx`):**
   - Move the billboard hero into a dedicated `BillboardHero` component.
   - Track viewport-relative scroll progress (`[-1, 1]`) via passive `scroll` + `requestAnimationFrame` (disabled when `prefers-reduced-motion: reduce`).
   - Track fine-pointer `(nx, ny)` for 3D panel tilt and opposing `z-scene` / `z-mid` / `z-near` layer parallax.
   - Render the 3 depth planes (`z-scene`, `z-mid` with `#naga-weave`, `z-near` with edge-bled Naga corner framing SVGs) and `relative z-20` interactive `min-h-[48px]` controls.
2. **Add 2.5D Layer & Accessibility Styles (`src/index.css`):**
   - Define `.sky-layer-scene`, `.sky-layer-mid`, `.sky-layer-near` smooth GPU-composited `transform` styles and `::selection` / `:focus-visible` Woven Billboard theming.
   - Ensure `@media (prefers-reduced-motion: reduce)` neutralizes all 2.5D layer transforms and animations.
3. **Wire into `src/App.tsx`:**
   - Replace the inline billboard JSX with `<BillboardHero />` using existing `broadcasts`, `activeSlide`, `isPaused`, and `getVentureTheme`.
4. **Verify:**
   - Run `powershell -ExecutionPolicy Bypass -File .\scripts\preflight-audit.ps1`.
   - Run `/impeccable audit` across Accessibility, Performance, Theming, Responsive Design, and Implementation Integrity.
