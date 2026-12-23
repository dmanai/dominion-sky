import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Megaphone, MessageCircle } from 'lucide-react';
import rawBroadcasts from './data/broadcasts.json';
import {
  normalizeDisplayText,
  normalizeLiveFeedItems,
  sanitizeBroadcasts,
  type SkyBroadcastItem,
  type SocialShoutoutItem,
} from './lib/skyPublicGate';
import { resolveSkyTheme } from './lib/skyTheme';
import { BillboardHero } from './components/BillboardHero';
import {
  BroadcastDeck,
  matchesDeckFilter,
  type DeckFilterCategory,
} from './components/BroadcastDeck';
import { SocialShoutouts } from './components/SocialShoutouts';
import { EcosystemBento, type EcosystemVenture } from './components/EcosystemBento';

const ECOSYSTEM_VENTURES: EcosystemVenture[] = [
  {
    id: 'dominion-events',
    name: 'Dominion Events',
    badge: 'Events',
    tagline: 'Celebration portals for winter weddings, youth nights & live guest timelines.',
    url: 'https://events.hornbillaistudio.in',
    ctaLabel: 'Open Events',
    accentTheme: 'crimson',
  },
  {
    id: 'tribal-harvest-catering',
    name: 'Tribal Harvest Catering',
    badge: 'Culinary',
    tagline: 'Authentic Naga culinary feasts & group catering across Nagaland.',
    url: 'https://catering.hornbillaistudio.in',
    ctaLabel: 'Explore Catering',
    accentTheme: 'magenta',
  },
  {
    id: 'first-pick',
    name: 'First Pick Cooperative',
    badge: 'Cooperative',
    tagline: 'Fresh local produce, cooperative bundles & neighborhood kitchen runs.',
    url: 'https://firstpick.hornbillaistudio.in',
    ctaLabel: 'Shop First Pick',
    accentTheme: 'emerald',
  },
  {
    id: 'myshop',
    name: 'MyShop',
    badge: 'Commerce',
    tagline: 'Lightweight WhatsApp mini-shops built for local Nagaland sellers.',
    url: 'https://myshop.hornbillaistudio.in',
    ctaLabel: 'Launch MyShop',
    accentTheme: 'cyan',
  },
  {
    id: 'hornbill-3d-map',
    name: 'Hornbill AI 3D Map',
    badge: 'Discovery',
    tagline: 'Interactive 3D Nagaland travel, heritage routes & festival discovery.',
    url: 'https://map.hornbillaistudio.in',
    ctaLabel: 'Open 3D Map',
    accentTheme: 'violet',
  },
  {
    id: 'digital-greetings',
    name: 'Digital Greetings & Wishes',
    badge: 'Greetings',
    tagline: 'Digital greeting cards, live wishes & community celebration moments.',
    url: 'https://live.hornbillaistudio.in',
    ctaLabel: 'Send Greetings',
    accentTheme: 'crimson',
  },
  {
    id: 'hornbill-ai-studio',
    name: 'Hornbill AI Studio',
    badge: 'Platform',
    tagline: 'AI tools, public stories & the parent DOMINION ecosystem gateway.',
    url: 'https://hornbillaistudio.in',
    ctaLabel: 'Visit Studio',
    accentTheme: 'magenta',
  },
  {
    id: 'feavi-creations',
    name: 'Feavi Creations',
    badge: 'Cakes & Gifts',
    tagline: 'Handcrafted custom theme cakes & curated festive gift hampers.',
    url: 'https://feavicreations.ai.studio',
    ctaLabel: 'Explore Feavi',
    accentTheme: 'emerald',
  },
];

const SHARE_SKY_WHATSAPP_URL = `https://wa.me/?text=${encodeURIComponent(
  'DOMINION SKY - Nagaland Digital Showcase\nExplore events, Naga feast catering, fresh local produce, MyShop, custom cakes, digital greetings, and the 3D Map.\n\nVisit: https://sky.hornbillaistudio.in'
)}`;

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<DeckFilterCategory>('All');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [pageScrollProgress, setPageScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [liveFeedMode, setLiveFeedMode] = useState(false);
  const [liveHeroBanners, setLiveHeroBanners] = useState<SkyBroadcastItem[]>([]);
  const [liveCampaignCards, setLiveCampaignCards] = useState<SkyBroadcastItem[]>([]);
  const [liveSocialReels, setLiveSocialReels] = useState<SocialShoutoutItem[]>([]);

  const staticBroadcasts = useMemo(
    () => sanitizeBroadcasts(rawBroadcasts as unknown as Record<string, unknown>[]),
    []
  );

  // Live feed consumer preserved from commit 5cf804a (reads VITE_SKY_FEED_URL at build/runtime)
  useEffect(() => {
    const feedUrl = String(import.meta.env.VITE_SKY_FEED_URL || '').trim();
    if (!feedUrl) return;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);

    fetch(feedUrl, { signal: controller.signal, cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.items)) return;
        const normalized = normalizeLiveFeedItems(data.items as Record<string, unknown>[]);
        setLiveHeroBanners(normalized.heroBanners);
        setLiveCampaignCards(normalized.campaignCards);
        setLiveSocialReels(normalized.socialReels);
        setLiveFeedMode(true);
        setActiveSlide(0);
      })
      .catch(() => {
        // Keep static JSON fallback when VITE_SKY_FEED_URL is unreachable
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  const heroBroadcasts = liveFeedMode ? liveHeroBanners : staticBroadcasts;
  const deckBroadcasts = liveFeedMode ? liveCampaignCards : staticBroadcasts;

  const visibleBroadcasts = useMemo(
    () => deckBroadcasts.filter((item) => matchesDeckFilter(item, selectedCategory)),
    [deckBroadcasts, selectedCategory]
  );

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
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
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
    if (isPaused || heroBroadcasts.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroBroadcasts.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [isPaused, heroBroadcasts.length]);

  const currentSlide = heroBroadcasts[activeSlide] || heroBroadcasts[0];
  const currentTheme = currentSlide
    ? resolveSkyTheme(currentSlide.division, currentSlide.accentTheme)
    : resolveSkyTheme('First Pick Cooperative', 'emerald');

  const goPrev = () => {
    if (heroBroadcasts.length === 0) return;
    setActiveSlide((prev) => (prev - 1 + heroBroadcasts.length) % heroBroadcasts.length);
  };

  const goNext = () => {
    if (heroBroadcasts.length === 0) return;
    setActiveSlide((prev) => (prev + 1) % heroBroadcasts.length);
  };

  const marqueeItems = heroBroadcasts.length > 0 ? heroBroadcasts : deckBroadcasts;

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FAF7F2] text-[#1C1917] overflow-x-clip not-italic">
      {/* Subtle Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-[#E7E0D5]/60 pointer-events-none"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#0F766E] via-[#15803D] to-[#B45309]"
          style={{
            transform: `scaleX(${pageScrollProgress})`,
            transition: reducedMotion ? 'none' : 'transform 90ms linear',
          }}
        />
      </div>

      {/* Subtle Warm Paper Grain */}
      <div
        aria-hidden="true"
        className="sky-paper-grain pointer-events-none fixed inset-0 -z-10"
      />

      {/* Single-Line Announcement Ticker */}
      {marqueeItems.length > 0 && (
        <div
          className="sky-marquee-wrap overflow-hidden bg-[#2C221E] border-b border-[#3D2314]"
          aria-label="Live Broadcast Ticker"
        >
          <div className="sky-marquee-track py-2.5 text-sm font-semibold tracking-wide not-italic">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <a
                key={`${item.id}-${idx}`}
                href={item.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 text-[#FAF7F2] hover:text-white transition-colors whitespace-nowrap"
              >
                <span className="font-mono font-semibold uppercase tracking-wider text-[#E7C98F]">
                  {normalizeDisplayText(item.division)}
                </span>
                <span>{normalizeDisplayText(item.heroHeadline || item.title)}</span>
                <span aria-hidden="true" className="text-[#B8965A]">
                  /
                </span>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Parent Gateway Strip */}
      <div className="bg-[#F3ECE1] border-b border-[#E7E0D5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#2C221E]">
            DOMINION SKY — Public Broadcast &amp; Ecosystem Showcase
          </span>
          <a
            href="https://hornbillaistudio.in"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#FFFDF9] border border-[#D8CBB8] text-sm font-bold text-[#1C1917] not-italic transition-colors"
          >
            <span>Hornbill AI Studio</span>
            <ArrowUpRight className="w-4 h-4 shrink-0 text-[#0F766E]" />
          </a>
        </div>
      </div>

      {/* Editorial Header */}
      <header className="border-b border-[#E7E0D5] bg-[#FAF6F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="font-mono inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#D8CBB8] text-sm font-semibold text-[#3D2314]">
              <Compass className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span>sky.hornbillaistudio.in</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1C1917] not-italic">
              DOMINION SKY
            </h1>
            <p className="text-base sm:text-lg text-[#4A3B31] leading-relaxed not-italic">
              Warm editorial 3D showcase for Nagaland seasonal campaigns, Tribal Harvest feasts,
              local produce, digital greetings, and verified DOMINION ventures.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] text-sm font-bold text-[#14532D] not-italic">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span>Official Broadcasts</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        {/* 1. 3D Perspective Editorial Hero Billboard */}
        <BillboardHero
          broadcasts={heroBroadcasts}
          activeSlide={activeSlide}
          isPaused={isPaused}
          currentTheme={currentTheme}
          onTogglePause={() => setIsPaused((p) => !p)}
          onPrev={goPrev}
          onNext={goNext}
          onSelectSlide={setActiveSlide}
        />

        {/* 2. Horizontal 3D Coverflow Campaign Deck */}
        <BroadcastDeck
          broadcasts={visibleBroadcasts}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          getTheme={resolveSkyTheme}
          reducedMotion={reducedMotion}
        />

        {/* 3. Warm Glass / Parchment 9:16 Social Shoutouts Strip */}
        <SocialShoutouts liveReels={liveSocialReels} isLiveFeedMode={liveFeedMode} />

        {/* 4. Balanced 8-Card Tribal Harvest & EDEN Launch Hub */}
        <EcosystemBento ventures={ECOSYSTEM_VENTURES} reducedMotion={reducedMotion} />
      </main>

      {/* Public Footer */}
      <footer className="border-t border-[#E7E0D5] bg-[#FAF6F0] mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col items-center gap-5 text-center">
          <div className="text-base text-[#4A3B31] not-italic">
            <strong className="font-display font-bold text-[#1C1917]">DOMINION SKY</strong> —
            Public Broadcast &amp; Ecosystem Showcase for Nagaland
          </div>

          <nav
            aria-label="DOMINION Public Links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            <a
              href="https://hornbillaistudio.in"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F3ECE1] not-italic transition-colors"
            >
              <span>Hornbill AI Studio</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[#0F766E]" />
            </a>
            <a
              href="https://live.hornbillaistudio.in"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F3ECE1] not-italic transition-colors"
            >
              <span>Send Digital Greetings</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[#B45309]" />
            </a>
            <a
              href="https://myshop.hornbillaistudio.in"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-base font-semibold text-[#1C1917] hover:bg-[#F3ECE1] not-italic transition-colors"
            >
              <span>MyShop</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[#15803D]" />
            </a>
          </nav>

          <a
            href={SHARE_SKY_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-base font-bold not-italic shadow-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Share SKY on WhatsApp</span>
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
