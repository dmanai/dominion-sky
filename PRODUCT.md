# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Nagaland customers and community members discovering seasonal campaigns, announcements, and public DOMINION ventures.
- **Secondary users:** Customers sharing campaigns via WhatsApp (`wa.me`) or navigating to the parent gateway (`hornbillaistudio.in`).

## Product Purpose

DOMINION SKY (`sky.hornbillaistudio.in`) is DOMINION's public Broadcast, Campaigns & Ecosystem Growth Hub. It surfaces Founder-approved announcements and seasonal campaigns and routes visitors to DOMINION's public ventures and parent gateway.

## Positioning

A 100% static, ₹0-cost public broadcast and growth hub backed by a fail-closed pre-deploy Safety Gate (`scripts/safety-gate.mjs`) and strict constitutional separation from internal operations (`EDEN` / `hq.hornbillaistudio.in`) and parent SEO (`hornbillaistudio.in`).

## Operating Context

- **Public entry:** `https://sky.hornbillaistudio.in/` deployed as a static Vite + React + Tailwind site on Vercel.
- **Content source:** Static allowlisted `src/data/broadcasts.json` filtered at runtime by `src/lib/skyPublicGate.ts` (`founderApproved === true` and non-empty `decisionId`).
- **Parent gateway:** Prominent backlink to `https://hornbillaistudio.in` in header and footer.
- **Outbound venture links:** Links to `events.hornbillaistudio.in`, `catering.hornbillaistudio.in`, `firstpick.hornbillaistudio.in`, `tc.hornbillaistudio.in`, `feavicreations.ai.studio`, and `map.hornbillaistudio.in`.

## Capabilities and Constraints

- **₹0-cost static build:** Zero backend servers, zero Supabase keys, zero live database calls.
- **Zero PII & zero secrets:** No customer PII, phone numbers, personal Gmail addresses, `.env*` files, or API keys in `src/` or `public/`.
- **Strict LAB / EDEN / SKY separation:** Never link to `hq.hornbillaistudio.in`; never duplicate `hornbillaistudio.in` SEO routes (`/villages`, `/calendar`, `/ilp`).
- **Fail-closed Safety Gate:** `npm run build` runs `node scripts/safety-gate.mjs` first and exits non-zero on any secret/PII/image-cap (`< 300 KB`)/SEO/approval/dependency-audit failure.
- **SEO isolation:** Explicit `public/robots.txt` and `public/sitemap.xml` scoped strictly to `https://sky.hornbillaistudio.in/`.

## Brand Commitments

- **Name:** DOMINION SKY (`sky.hornbillaistudio.in`).
- **Venture names:** Dominion Events, Tribal Harvest Catering, First Pick Cooperative, Thrift & Credit, Feavi Creations, and Hornbill AI 3D Map.
- **Public copy rule:** Keep internal governance IDs and safety-gate jargon out of the visible public UI.

## Evidence on Hand

- `src/data/broadcasts.json`: 4 Founder-approved December 2026 campaign/broadcast entries.
- `scripts/safety-gate.mjs`: Automated 6-check fail-closed pre-deploy gate.
- `public/robots.txt` & `public/sitemap.xml`: Search-engine scope files for `https://sky.hornbillaistudio.in/`.

## Product Principles

1. **Zero-Leakage by Construction:** Never expose internal operations, PII, or credentials on the public layer.
2. **Fail-Closed Publishing:** Every build must pass all 6 automated Safety Gate checks and Founder approval before shipping.
3. **Clear Ecosystem Routing:** Direct visitors cleanly to the right public venture or parent gateway without SEO overlap.
4. **₹0 Static Simplicity:** Deliver high-craft presentation and WhatsApp shareability with zero backend or database cost.

## Accessibility & Inclusion

- Minimum `48px` touch targets (`min-h-[48px]`) on interactive buttons, filter pills, and controls across mobile and desktop.
- Respect `prefers-reduced-motion: reduce` for marquee and 3D billboard animations.
