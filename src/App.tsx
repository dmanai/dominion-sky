import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  ExternalLink,
  Megaphone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import rawBroadcasts from './data/broadcasts.json';
import { sanitizeBroadcasts, type SkyBroadcastItem } from './lib/skyPublicGate';

interface EcosystemVenture {
  id: string;
  name: string;
  tagline: string;
  url: string;
  badge: string;
}

const ECOSYSTEM_VENTURES: EcosystemVenture[] = [
  {
    id: 'events',
    name: 'Hornbill Events OS',
    tagline: 'Live celebration portals for weddings, birthdays, anniversaries, and community gatherings.',
    url: 'https://events.hornbillaistudio.in',
    badge: 'EDEN Venture',
  },
  {
    id: 'catering',
    name: 'Tribal Harvest Catering',
    tagline: 'Authentic Nagaland culinary curation and seasonal feast bookings.',
    url: 'https://catering.hornbillaistudio.in',
    badge: 'EDEN Venture',
  },
  {
    id: 'firstpick',
    name: 'First Pick Cooperative',
    tagline: 'Fresh local produce and neighborhood essentials direct from growers.',
    url: 'https://firstpick.hornbillaistudio.in',
    badge: 'EDEN Venture',
  },
  {
    id: 'tc',
    name: 'T&C Hornbill',
    tagline: 'Trusted community member portal and cooperative services.',
    url: 'https://tc.hornbillaistudio.in',
    badge: 'EDEN Venture',
  },
  {
    id: 'feavi',
    name: 'Feavi Creations',
    tagline: 'Creative studio showcase, handcrafted goods, and digital storytelling.',
    url: 'https://feavicreations.ai.studio',
    badge: 'EDEN Venture',
  },
  {
    id: 'map',
    name: 'Hornbill AI 3D Map',
    tagline: 'Interactive 3D Nagaland travel, heritage, and festival discovery map.',
    url: 'https://map.hornbillaistudio.in',
    badge: 'Ecosystem Map',
  },
];

const CATEGORIES: Array<'All' | SkyBroadcastItem['category']> = [
  'All',
  'Broadcast',
  'Campaign',
  'Ecosystem',
];

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkyBroadcastItem['category']>('All');

  const broadcasts = useMemo(
    () => sanitizeBroadcasts(rawBroadcasts as unknown as Record<string, unknown>[]),
    []
  );

  const visibleBroadcasts = useMemo(() => {
    if (selectedCategory === 'All') return broadcasts;
    return broadcasts.filter((item) => item.category === selectedCategory);
  }, [broadcasts, selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#3D2314]">
      {/* Parent Gateway Strip */}
      <div className="bg-[#F3ECE1] border-b border-[#B8965A]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#3D2314]">
            DOMINION SKY · Official Broadcast, Campaigns &amp; Ecosystem Growth Hub
          </span>
          <a
            href="https://hornbillaistudio.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] sm:min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#B8965A]/60 hover:bg-[#FFFDF9] font-bold text-[#3D2314] transition"
          >
            <span>Part of the DOMINION Ecosystem · Visit Parent Gateway: Hornbill AI Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#B8965A]" />
          </a>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-[#FFFDF9] border-b border-[#B8965A]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3ECE1] border border-[#B8965A]/50 text-xs font-bold tracking-wider uppercase text-[#3D2314]">
              <Compass className="w-3.5 h-3.5 text-[#2E6F40]" />
              <span>sky.hornbillaistudio.in</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#3D2314]">
              DOMINION SKY
            </h1>
            <p className="text-sm sm:text-base text-[#3D2314]/80 leading-relaxed">
              Broadcast, Campaigns &amp; Ecosystem Growth Hub — presenting Founder-approved
              announcements and direct gateways to every public DOMINION venture.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#B8965A]/60 text-xs font-semibold text-[#2E6F40]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>LAB-DEC-0002 · Fail-Closed Safety Gate Active</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* Official Broadcasts & Campaigns */}
        <section aria-labelledby="broadcasts-heading" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#2E6F40]" />
              <h2 id="broadcasts-heading" className="text-xl sm:text-2xl font-bold text-[#3D2314]">
                Official Broadcasts &amp; Campaigns
              </h2>
            </div>

            <div aria-label="Broadcast Category Filter" className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-[#2E6F40] text-white border-[#2E6F40]'
                        : 'bg-[#FFFDF9] text-[#3D2314] border-[#B8965A]/50 hover:bg-[#F3ECE1]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleBroadcasts.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl bg-[#FFFDF9] border border-[#B8965A]/45 p-5 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F3ECE1] border border-[#B8965A]/40 font-bold text-[#3D2314]">
                      <span>{item.division}</span>
                      <span>·</span>
                      <span className="text-[#2E6F40]">{item.category}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#3D2314]/70">
                      {item.decisionId} · {item.publishedAt}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#3D2314]">{item.title}</h3>
                  <p className="text-sm text-[#3D2314]/80 leading-relaxed">{item.summary}</p>
                </div>

                <div>
                  <a
                    href={item.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3D2314] hover:bg-[#2A170D] text-[#FAF7F2] text-xs font-bold tracking-wide transition"
                  >
                    <span>{item.ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#B8965A]" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Ecosystem Growth Cards */}
        <section aria-labelledby="ecosystem-heading" className="space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#B8965A]" />
              <h2 id="ecosystem-heading" className="text-xl sm:text-2xl font-bold text-[#3D2314]">
                DOMINION Ecosystem Growth Hub
              </h2>
            </div>
            <p className="text-sm text-[#3D2314]/80">
              Explore all 5 public EDEN ventures and the 3D Nagaland discovery map.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ECOSYSTEM_VENTURES.map((venture) => (
              <div
                key={venture.id}
                className="rounded-2xl bg-[#F3ECE1]/70 border border-[#B8965A]/50 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#B8965A]/40 text-[11px] font-bold text-[#2E6F40]">
                    {venture.badge}
                  </span>
                  <h3 className="text-base font-bold text-[#3D2314]">{venture.name}</h3>
                  <p className="text-xs sm:text-sm text-[#3D2314]/80 leading-relaxed">
                    {venture.tagline}
                  </p>
                </div>

                <a
                  href={venture.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#FFFDF9] border border-[#B8965A]/70 text-xs font-bold text-[#3D2314] transition"
                >
                  <span>Visit {venture.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#B8965A]" />
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer with Parent Gateway Backlink */}
      <footer className="bg-[#FFFDF9] border-t border-[#B8965A]/30 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#3D2314]/80">
          <div>
            <strong>DOMINION SKY</strong> (`sky.hornbillaistudio.in`) — Static Public Hub · Zero
            Customer PII · Governed by <span className="font-mono">LAB-DEC-0002</span>
          </div>
          <a
            href="https://hornbillaistudio.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3ECE1] hover:bg-[#FAF7F2] border border-[#B8965A]/60 font-bold text-[#3D2314] transition"
          >
            <span>Part of the DOMINION Ecosystem · Visit Parent Gateway: Hornbill AI Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#B8965A]" />
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
