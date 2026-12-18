import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Megaphone, MessageCircle } from 'lucide-react';
import rawBroadcasts from './data/broadcasts.json';
import { sanitizeBroadcasts, type SkyBroadcastItem } from './lib/skyPublicGate';
import { BillboardHero, type VentureTheme } from './components/BillboardHero';
import { BroadcastDeck } from './components/BroadcastDeck';
import { SocialShoutouts } from './components/SocialShoutouts';
import { EcosystemBento, type EcosystemVenture } from './components/EcosystemBento';

const VENTURE_THEMES: Record<string, VentureTheme> = {
  'Tribal Harvest Catering': {
    accentHex: '#E11D48',
    secondaryHex: '#F59E0B',
    glowRgba: 'rgba(225, 29, 72, 0.36)',
    gradient: 'linear-gradient(135deg, #BE123C 0%, #B45309 100%)',
    pillText: '#F59E0B',
  },
  'Feavi Creations': {
    accentHex: '#8B5CF6',
    secondaryHex: '#C084FC',
    glowRgba: 'rgba(139, 92, 246, 0.38)',
    gradient: 'linear-gradient(135deg, #6D28D9 0%, #9D174D 100%)',
    pillText: '#C084FC',
  },
  'Dominion Events': {
    accentHex: '#D97706',
    secondaryHex: '#FBBF24',
    glowRgba: 'rgba(245, 158, 11, 0.34)',
    gradient: 'linear-gradient(135deg, #B45309 0%, #4338CA 100%)',
    pillText: '#FBBF24',
  },
  'First Pick Cooperative': {
    accentHex: '#059669',
    secondaryHex: '#34D399',
    glowRgba: 'rgba(16, 185, 129, 0.36)',
    gradient: 'linear-gradient(135deg, #047857 0%, #B45309 100%)',
    pillText: '#34D399',
  },
  'Thrift & Credit': {
    accentHex: '#0D9488',
    secondaryHex: '#2DD4BF',
    glowRgba: 'rgba(20, 184, 166, 0.34)',
    gradient: 'linear-gradient(135deg, #0F766E 0%, #1E3A8A 100%)',
    pillText: '#2DD4BF',
  },
  'Hornbill AI 3D Map': {
    accentHex: '#0284C7',
    secondaryHex: '#22D3EE',
    glowRgba: 'rgba(6, 182, 212, 0.38)',
    gradient: 'linear-gradient(135deg, #0369A1 0%, #1E1B4B 100%)',
    pillText: '#22D3EE',
  },
};

const DEFAULT_THEME: VentureTheme = {
  accentHex: '#0284C7',
  secondaryHex: '#22D3EE',
  glowRgba: 'rgba(34, 211, 238, 0.32)',
  gradient: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 100%)',
  pillText: '#22D3EE',
};

function getVentureTheme(name: string): VentureTheme {
  return VENTURE_THEMES[name] || DEFAULT_THEME;
}

const ECOSYSTEM_VENTURES: EcosystemVenture[] = [
  {
    id: 'events',
    name: 'Dominion Events',
    tagline:
      'Dedicated celebration portals for winter weddings, youth fellowship nights, and New Year community gatherings across Nagaland.',
    url: 'https://events.hornbillaistudio.in',
    badge: 'Celebrations & Portals',
    spanClass: 'lg:col-span-4',
    featured: true,
  },
  {
    id: 'catering',
    name: 'Tribal Harvest Catering',
    tagline: 'Authentic Naga feast menus for winter weddings & fellowships.',
    url: 'https://catering.hornbillaistudio.in',
    badge: 'Culinary & Feasts',
    spanClass: 'lg:col-span-2',
  },
  {
    id: 'firstpick',
    name: 'First Pick Cooperative',
    tagline:
      'Fresh local produce and neighborhood kitchen essentials for home BBQ, momo, chow, and sticky roti runs.',
    url: 'https://firstpick.hornbillaistudio.in',
    badge: 'Fresh Produce',
    spanClass: 'lg:col-span-3',
  },
  {
    id: 'feavi',
    name: 'Feavi Creations',
    tagline:
      'Handcrafted December custom theme cakes and curated gift hampers for teams, churches, and families.',
    url: 'https://feavicreations.ai.studio',
    badge: 'Cakes & Creations',
    spanClass: 'lg:col-span-3',
  },
  {
    id: 'tc',
    name: 'Thrift & Credit',
    tagline: 'Trusted community member & cooperative portal.',
    url: 'https://tc.hornbillaistudio.in',
    badge: 'Cooperative Portal',
    spanClass: 'lg:col-span-2',
  },
  {
    id: 'map',
    name: 'Hornbill AI 3D Map',
    tagline:
      'Interactive 3D Nagaland discovery map highlighting Hornbill Festival 2026 routes, heritage landmarks, and regional travel.',
    url: 'https://map.hornbillaistudio.in',
    badge: 'Ecosystem 3D Map',
    spanClass: 'lg:col-span-4',
    featured: true,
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
  const [pageScrollProgress, setPageScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const broadcasts = useMemo(
    () => sanitizeBroadcasts(rawBroadcasts as unknown as Record<string, unknown>[]),
    []
  );

  const visibleBroadcasts = useMemo(() => {
    if (selectedCategory === 'All') return broadcasts;
    return broadcasts.filter((item) => item.category === selectedCategory);
  }, [broadcasts, selectedCategory]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlReduced = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReduced = () => setReducedMotion(urlReduced || mediaQuery.matches);
    syncReduced();

    mediaQuery.addEventListener('change', syncReduced);
    return () => mediaQuery.removeEventListener('change', syncReduced);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(doc.scrollHeight - window.innerHeight, 1);
      const ratio = Math.max(0, Math.min(1, window.scrollY / scrollable));
      setPageScrollProgress(Number(ratio.toFixed(4)));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (isPaused || broadcasts.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % broadcasts.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, broadcasts.length]);

  const currentSlide = broadcasts[activeSlide] || broadcasts[0];
  const currentTheme = currentSlide ? getVentureTheme(currentSlide.division) : DEFAULT_THEME;

  const goPrev = () => {
    setActiveSlide((prev) => (prev - 1 + broadcasts.length) % broadcasts.length);
  };

  const goNext = () => {
    setActiveSlide((prev) => (prev + 1) % broadcasts.length);
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#070B14] text-[#F8FAFC] overflow-x-clip">
      {/* Top Luminous Gradient Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-white/5 pointer-events-none"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400 shadow-[0_0_12px_rgba(34,211,238,0.75)]"
          style={{
            transform: `scaleX(${pageScrollProgress})`,
            transition: reducedMotion ? 'none' : 'transform 90ms linear',
          }}
        />
      </div>

      {/* Animated Obsidian Sky Aurora Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <div
          className="sky-aurora-pool-a absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full blur-[130px] opacity-35"
          style={{ background: 'radial-gradient(circle, #312E81 0%, transparent 70%)' }}
        />
        <div
          className="sky-aurora-pool-b absolute top-1/4 -right-32 w-[540px] h-[540px] rounded-full blur-[130px] opacity-30"
          style={{ background: 'radial-gradient(circle, #0E7490 0%, transparent 70%)' }}
        />
        <div
          className="sky-aurora-pool-a absolute bottom-0 left-1/4 w-[520px] h-[520px] rounded-full blur-[140px] opacity-25"
          style={{ background: 'radial-gradient(circle, #065F46 0%, transparent 70%)' }}
        />
        <div
          className="sky-aurora-pool-b absolute -bottom-32 right-1/5 w-[460px] h-[460px] rounded-full blur-[140px] opacity-20"
          style={{ background: 'radial-gradient(circle, #B45309 0%, transparent 70%)' }}
        />
      </div>

      {/* 3% CSS Film Grain Overlay */}
      <div
        aria-hidden="true"
        className="sky-film-grain pointer-events-none fixed inset-0 -z-10"
      />

      {/* 1. Seamless Infinite LED Text Marquee Ribbon */}
      <div
        className="sky-marquee-wrap overflow-hidden bg-[#050811]/95 border-b border-white/10 backdrop-blur-md"
        aria-label="Live Broadcast Ticker"
      >
        <div className="sky-marquee-track py-2.5 text-xs font-semibold tracking-wide">
          {[...broadcasts, ...broadcasts].map((item, idx) => {
            const theme = getVentureTheme(item.division);
            return (
              <a
                key={`${item.id}-${idx}`}
                href={item.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 text-slate-200 hover:text-white transition whitespace-nowrap"
              >
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: theme.secondaryHex,
                    boxShadow: `0 0 8px ${theme.secondaryHex}`,
                  }}
                />
                <span
                  className="font-display font-bold uppercase tracking-wider"
                  style={{ color: theme.secondaryHex }}
                >
                  {item.division}
                </span>
                <span>{item.heroHeadline || item.title}</span>
                <span className="text-cyan-400/70">✦</span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Parent Gateway Strip */}
      <div className="bg-slate-950/70 border-b border-white/10 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-300">
            DOMINION SKY · Official Broadcast, Campaigns &amp; Ecosystem Growth Hub
          </span>
          <a
            href="https://hornbillaistudio.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 font-bold text-white transition"
          >
            <span>Part of the DOMINION Ecosystem · Visit Parent Gateway: Hornbill AI Studio</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
          </a>
        </div>
      </div>

      {/* Main Header */}
      <header className="relative border-b border-white/10 bg-[#070B14]/60 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-cyan-400/30 text-xs font-bold tracking-wider uppercase text-cyan-300">
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>sky.hornbillaistudio.in</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-amber-200 bg-clip-text text-transparent">
              DOMINION SKY
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Illuminated 3D Digital Billboard &amp; Ecosystem Growth Hub — featuring seasonal
              campaigns and direct gateways to every public DOMINION venture.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs font-bold text-emerald-300">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span>Official DOMINION Broadcasts</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-14">
        {/* 3. Interactive 3D Perspective Hero Billboard */}
        <BillboardHero
          broadcasts={broadcasts}
          activeSlide={activeSlide}
          isPaused={isPaused}
          currentTheme={currentTheme}
          onTogglePause={() => setIsPaused((p) => !p)}
          onPrev={goPrev}
          onNext={goNext}
          onSelectSlide={setActiveSlide}
        />

        {/* 4. Horizontal 3D Coverflow Scroll Deck */}
        <BroadcastDeck
          broadcasts={visibleBroadcasts}
          selectedCategory={selectedCategory}
          categories={CATEGORIES}
          onSelectCategory={setSelectedCategory}
          getTheme={getVentureTheme}
          reducedMotion={reducedMotion}
        />

        {/* 5. 9:16 Vertical Glass Reel Strip */}
        <SocialShoutouts />

        {/* 6. Asymmetric Bento Grid */}
        <EcosystemBento
          ventures={ECOSYSTEM_VENTURES}
          getTheme={getVentureTheme}
          reducedMotion={reducedMotion}
        />
      </main>

      {/* Footer with Share SKY & Parent Gateway Backlink */}
      <footer className="border-t border-white/10 bg-[#050811]/90 backdrop-blur-xl mt-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
          <div>
            <strong className="font-display text-white">DOMINION SKY</strong> (sky.hornbillaistudio.in)
            — Official Broadcast &amp; Ecosystem Growth Hub
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                '*DOMINION SKY — Nagaland Digital Billboard* ✨\nWinter weddings, Naga feast catering, custom cakes, local BBQ produce & the Hornbill 3D Map — all in one place.\n\nExplore here: https://sky.hornbillaistudio.in'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-bold tracking-wide transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Share SKY on WhatsApp</span>
            </a>
            <a
              href="https://hornbillaistudio.in"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 font-bold text-white transition"
            >
              <span>Part of the DOMINION Ecosystem · Visit Parent Gateway: Hornbill AI Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
