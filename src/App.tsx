import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Megaphone,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import rawBroadcasts from './data/broadcasts.json';
import { sanitizeBroadcasts, type SkyBroadcastItem } from './lib/skyPublicGate';

interface VentureTheme {
  accentHex: string;
  gradient: string;
  pillText: string;
}

const VENTURE_THEMES: Record<string, VentureTheme> = {
  'Tribal Harvest Catering': {
    accentHex: '#B84A27',
    gradient: 'linear-gradient(135deg, #B84A27 0%, #7C2D12 100%)',
    pillText: '#B84A27',
  },
  'Feavi Creations': {
    accentHex: '#9D174D',
    gradient: 'linear-gradient(135deg, #9D174D 0%, #6B1137 100%)',
    pillText: '#9D174D',
  },
  'Dominion Events': {
    accentHex: '#B8965A',
    gradient: 'linear-gradient(135deg, #B8965A 0%, #7A5C29 100%)',
    pillText: '#8A6D3B',
  },
  'First Pick Cooperative': {
    accentHex: '#2E6F40',
    gradient: 'linear-gradient(135deg, #2E6F40 0%, #1B4728 100%)',
    pillText: '#2E6F40',
  },
  'Thrift & Credit': {
    accentHex: '#0F766E',
    gradient: 'linear-gradient(135deg, #0F766E 0%, #115E59 100%)',
    pillText: '#0F766E',
  },
  'Hornbill AI 3D Map': {
    accentHex: '#0284C7',
    gradient: 'linear-gradient(135deg, #0284C7 0%, #075985 100%)',
    pillText: '#0284C7',
  },
};

const DEFAULT_THEME: VentureTheme = {
  accentHex: '#3D2314',
  gradient: 'linear-gradient(135deg, #3D2314 0%, #241309 100%)',
  pillText: '#3D2314',
};

function getVentureTheme(name: string): VentureTheme {
  return VENTURE_THEMES[name] || DEFAULT_THEME;
}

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
    name: 'Dominion Events',
    tagline:
      'Complete celebration & event planning portals for weddings, picnics, church, NGO, and community gatherings across Nagaland.',
    url: 'https://events.hornbillaistudio.in',
    badge: 'Celebrations & Portals',
  },
  {
    id: 'catering',
    name: 'Tribal Harvest Catering',
    tagline: 'Authentic Nagaland culinary curation and seasonal feast bookings.',
    url: 'https://catering.hornbillaistudio.in',
    badge: 'Culinary & Feasts',
  },
  {
    id: 'firstpick',
    name: 'First Pick Cooperative',
    tagline: 'Fresh local produce and neighborhood essentials direct from growers.',
    url: 'https://firstpick.hornbillaistudio.in',
    badge: 'Fresh Produce',
  },
  {
    id: 'tc',
    name: 'Thrift & Credit',
    tagline: 'Trusted community member portal and cooperative services.',
    url: 'https://tc.hornbillaistudio.in',
    badge: 'Cooperative Portal',
  },
  {
    id: 'feavi',
    name: 'Feavi Creations',
    tagline:
      'Theme-based creations and custom cakes crafted for birthdays, weddings, and festive celebrations.',
    url: 'https://feavicreations.ai.studio',
    badge: 'Cakes & Creations',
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
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const broadcasts = useMemo(
    () => sanitizeBroadcasts(rawBroadcasts as unknown as Record<string, unknown>[]),
    []
  );

  const visibleBroadcasts = useMemo(() => {
    if (selectedCategory === 'All') return broadcasts;
    return broadcasts.filter((item) => item.category === selectedCategory);
  }, [broadcasts, selectedCategory]);

  useEffect(() => {
    if (isPaused || broadcasts.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % broadcasts.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, broadcasts.length]);

  const currentSlide = broadcasts[activeSlide] || broadcasts[0];
  const currentTheme = currentSlide ? getVentureTheme(currentSlide.division) : DEFAULT_THEME;

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-ny * 5).toFixed(2)), ry: Number((nx * 6).toFixed(2)) });
  };

  const handleHeroPointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + broadcasts.length) % broadcasts.length);
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % broadcasts.length);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#3D2314]">
      {/* 1. Live Scrolling Billboard Ticker (CSS-Only, Zero DB) */}
      <div
        className="sky-marquee-wrap overflow-hidden bg-[#3D2314] text-[#FAF7F2] border-b border-[#B8965A]/50"
        aria-label="Live Broadcast Ticker"
      >
        <div className="sky-marquee-track py-2 text-xs font-semibold tracking-wide">
          {[...broadcasts, ...broadcasts].map((item, idx) => {
            const theme = getVentureTheme(item.division);
            return (
              <a
                key={`${item.id}-${idx}`}
                href={item.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 hover:underline whitespace-nowrap"
              >
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: theme.accentHex }}
                />
                <span className="text-[#E7C98F] font-bold uppercase tracking-wider">
                  {item.division}
                </span>
                <span>{item.title}</span>
                <span className="text-[#B8965A]">✦</span>
              </a>
            );
          })}
        </div>
      </div>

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
            className="min-h-[48px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#B8965A]/60 hover:bg-[#FFFDF9] font-bold text-[#3D2314] transition"
          >
            <span>Part of the DOMINION Ecosystem · Visit Parent Gateway: Hornbill AI Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#B8965A]" />
          </a>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-[#FFFDF9] border-b border-[#B8965A]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3ECE1] border border-[#B8965A]/50 text-xs font-bold tracking-wider uppercase text-[#3D2314]">
              <Compass className="w-3.5 h-3.5 text-[#2E6F40]" />
              <span>sky.hornbillaistudio.in</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#3D2314]">
              DOMINION SKY
            </h1>
            <p className="text-sm sm:text-base text-[#3D2314]/80 leading-relaxed">
              Colorful 3D Digital Billboard &amp; Ecosystem Growth Hub — featuring seasonal
              campaigns and direct gateways to every public DOMINION venture.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#B8965A]/60 text-xs font-semibold text-[#2E6F40]">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span>Official DOMINION Broadcasts</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* 2. 3D Perspective Digital Billboard Hero Stage */}
        {currentSlide && (
          <section aria-labelledby="billboard-hero-heading" className="space-y-4">
            <div
              className="sky-billboard-stage"
              onPointerMove={handleHeroPointerMove}
              onPointerLeave={handleHeroPointerLeave}
            >
              <div
                className="sky-billboard-panel relative overflow-hidden rounded-3xl border border-white/25 p-6 sm:p-10 text-white"
                style={{
                  background: currentTheme.gradient,
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                {/* Inline SVG Naga-Inspired Geometric Weave Backdrop (< 2 KB) */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern
                      id="naga-weave"
                      width="48"
                      height="48"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M24 2 L46 24 L24 46 L2 24 Z"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M24 10 L38 24 L24 38 L10 24 Z"
                        fill="none"
                        stroke="#FAF7F2"
                        strokeWidth="1"
                      />
                      <circle cx="24" cy="24" r="2.2" fill="#FFFFFF" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#naga-weave)" />
                </svg>

                <div className="relative z-10 flex flex-col gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 font-bold uppercase tracking-wider">
                      <span>{currentSlide.division}</span>
                      <span>·</span>
                      <span>{currentSlide.category}</span>
                    </span>
                    <span className="font-semibold text-white/90">{currentSlide.publishedAt}</span>
                  </div>

                  <div className="space-y-3 max-w-3xl">
                    <h2
                      id="billboard-hero-heading"
                      className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-xs"
                    >
                      {currentSlide.title}
                    </h2>
                    <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                      {currentSlide.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={currentSlide.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-white text-[#3D2314] text-xs sm:text-sm font-extrabold tracking-wide shadow-md transition"
                      >
                        <span>{currentSlide.ctaLabel}</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `${currentSlide.title} — ${currentSlide.ctaUrl}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/35 text-white text-xs sm:text-sm font-bold transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Share on WhatsApp</span>
                      </a>
                    </div>

                    {/* Billboard Controls (48px+ touch targets) */}
                    <div className="flex items-center gap-1.5" aria-label="Billboard Controls">
                      <button
                        type="button"
                        onClick={() => setIsPaused((p) => !p)}
                        aria-label={isPaused ? 'Play billboard rotation' : 'Pause billboard rotation'}
                        className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white cursor-pointer transition"
                      >
                        {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous campaign slide"
                        className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white cursor-pointer transition"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next campaign slide"
                        className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white cursor-pointer transition"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Slide Indicator Dots */}
                  <div className="flex items-center gap-1" role="tablist" aria-label="Billboard Slides">
                    {broadcasts.map((slide, idx) => {
                      const isCurrent = idx === activeSlide;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`Show slide ${idx + 1}: ${slide.division}`}
                          onClick={() => setActiveSlide(idx)}
                          className="min-h-[48px] min-w-[36px] inline-flex items-center justify-center cursor-pointer"
                        >
                          <span
                            className={`h-2.5 rounded-full transition-all ${
                              isCurrent ? 'w-8 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Color-Coded Broadcast & Campaign Cards */}
        <section aria-labelledby="broadcasts-heading" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#2E6F40]" />
              <h2 id="broadcasts-heading" className="text-xl sm:text-2xl font-bold text-[#3D2314]">
                Official Broadcasts &amp; Campaigns
              </h2>
            </div>

            <div
              aria-label="Broadcast Category Filter"
              className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[48px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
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
            {visibleBroadcasts.map((item) => {
              const theme = getVentureTheme(item.division);
              const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
                `${item.title} — ${item.ctaUrl}`
              )}`;
              return (
                <div key={item.id} className="sky-card-perspective">
                  <article className="sky-card-3d h-full overflow-hidden rounded-2xl bg-[#FFFDF9] border border-[#B8965A]/45 flex flex-col justify-between shadow-xs">
                    {/* Color-Coded Billboard Header Band */}
                    <div
                      className="px-5 py-3 text-white flex flex-wrap items-center justify-between gap-2 text-xs font-bold"
                      style={{ backgroundColor: theme.accentHex }}
                    >
                      <span className="uppercase tracking-wider">
                        {item.division} · {item.category}
                      </span>
                      <span className="text-white/90 font-semibold">{item.publishedAt}</span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-[#3D2314]">{item.title}</h3>
                        <p className="text-sm text-[#3D2314]/80 leading-relaxed">{item.summary}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={item.ctaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3D2314] hover:bg-[#2A170D] text-[#FAF7F2] text-xs font-bold tracking-wide transition"
                        >
                          <span>{item.ctaLabel}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#B8965A]" />
                        </a>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3ECE1] border border-[#2E6F40]/45 text-[#2E6F40] text-xs font-bold tracking-wide transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Share on WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </section>

        {/* Color-Coded Ecosystem Growth Cards */}
        <section aria-labelledby="ecosystem-heading" className="space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#B8965A]" />
              <h2 id="ecosystem-heading" className="text-xl sm:text-2xl font-bold text-[#3D2314]">
                DOMINION Ecosystem Growth Hub
              </h2>
            </div>
            <p className="text-sm text-[#3D2314]/80">
              Explore all DOMINION public ventures and the 3D Nagaland discovery map.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {ECOSYSTEM_VENTURES.map((venture) => {
              const theme = getVentureTheme(venture.name);
              return (
                <div key={venture.id} className="sky-card-perspective">
                  <div className="sky-card-3d h-full overflow-hidden rounded-2xl bg-[#FFFDF9] border border-[#B8965A]/45 flex flex-col justify-between shadow-xs">
                    {/* Color-Coded Billboard Header Band */}
                    <div
                      className="px-4 py-2.5 text-white flex items-center justify-between text-[11px] font-bold uppercase tracking-wider"
                      style={{ backgroundColor: theme.accentHex }}
                    >
                      <span>{venture.badge}</span>
                      <Sparkles className="w-3.5 h-3.5 opacity-90" />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <h3 className="text-base font-bold text-[#3D2314]">{venture.name}</h3>
                        <p className="text-xs sm:text-sm text-[#3D2314]/80 leading-relaxed">
                          {venture.tagline}
                        </p>
                      </div>

                      <a
                        href={venture.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3ECE1] border border-[#B8965A]/70 text-xs font-bold text-[#3D2314] transition"
                      >
                        <span>Visit {venture.name}</span>
                        <ArrowUpRight className="w-4 h-4" style={{ color: theme.pillText }} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer with Parent Gateway Backlink (no backticks around domain) */}
      <footer className="bg-[#FFFDF9] border-t border-[#B8965A]/30 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#3D2314]/80">
          <div>
            <strong>DOMINION SKY</strong> (sky.hornbillaistudio.in) — Official Broadcast &amp;
            Ecosystem Growth Hub
          </div>
          <a
            href="https://hornbillaistudio.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F3ECE1] hover:bg-[#FAF7F2] border border-[#B8965A]/60 font-bold text-[#3D2314] transition"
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
