import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Compass, Mail, Megaphone, MessageCircle } from 'lucide-react';
import rawBroadcasts from './data/broadcasts.json';
import {
  HERO_DEFAULT_INTERVAL_MS,
  broadcastsToHeroSlides,
  clampHeroIntervalMs,
  normalizeDisplayText,
  normalizeHeroBanners,
  normalizeLaunchHubCards,
  normalizeLiveFeedItems,
  sanitizeBroadcasts,
  type PublicHeroBannerSlide,
  type PublicLaunchHubCard,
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
import { EcosystemBento } from './components/EcosystemBento';

const FALLBACK_LAUNCH_HUB_CARDS: PublicLaunchHubCard[] = [
  {
    id: 'dominion-events',
    slug: 'dominion-events',
    title: 'Dominion Events',
    category: 'Events',
    description: 'Celebration portals for winter weddings, youth nights & live guest timelines.',
    url: 'https://events.hornbillaistudio.in',
    ctaLabel: 'Open Events',
    themeKey: 'crimson',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 1,
  },
  {
    id: 'tribal-harvest-catering',
    slug: 'tribal-harvest-catering',
    title: 'Tribal Harvest Catering',
    category: 'Culinary',
    description: 'Authentic Naga culinary feasts & group catering across Nagaland.',
    url: 'https://catering.hornbillaistudio.in',
    ctaLabel: 'Explore Catering',
    themeKey: 'magenta',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 2,
  },
  {
    id: 'first-pick',
    slug: 'first-pick',
    title: 'First Pick Cooperative',
    category: 'Cooperative',
    description: 'Fresh local produce, cooperative bundles & neighborhood kitchen runs.',
    url: 'https://firstpick.hornbillaistudio.in',
    ctaLabel: 'Shop First Pick',
    themeKey: 'emerald',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 3,
  },
  {
    id: 'myshop',
    slug: 'myshop',
    title: 'MyShop',
    category: 'Commerce',
    description: 'Lightweight WhatsApp mini-shops built for local Nagaland sellers.',
    url: 'https://myshop.hornbillaistudio.in',
    ctaLabel: 'Launch MyShop',
    themeKey: 'cyan',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 4,
  },
  {
    id: 'hornbill-3d-map',
    slug: 'hornbill-3d-map',
    title: 'Hornbill AI 3D Map',
    category: 'Discovery',
    description: 'Interactive 3D Nagaland travel, heritage routes & festival discovery.',
    url: 'https://map.hornbillaistudio.in',
    ctaLabel: 'Open 3D Map',
    themeKey: 'violet',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 5,
  },
  {
    id: 'digital-greetings',
    slug: 'digital-greetings',
    title: 'Digital Greetings & Wishes',
    category: 'Greetings',
    description: 'Digital greeting cards, live wishes & community celebration moments.',
    url: 'https://live.hornbillaistudio.in',
    ctaLabel: 'Send Greetings',
    themeKey: 'crimson',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 6,
  },
  {
    id: 'hornbill-ai-studio',
    slug: 'hornbill-ai-studio',
    title: 'Hornbill AI Studio',
    category: 'Platform',
    description: 'AI tools, public stories & the parent DOMINION ecosystem gateway.',
    url: 'https://hornbillaistudio.in',
    ctaLabel: 'Visit Studio',
    themeKey: 'magenta',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 7,
  },
  {
    id: 'feavi-creations',
    slug: 'feavi-creations',
    title: 'Feavi Creations',
    category: 'Cakes & Gifts',
    description: 'Handcrafted custom theme cakes & curated festive gift hampers.',
    url: 'https://feavicreations.ai.studio',
    ctaLabel: 'Explore Feavi',
    themeKey: 'emerald',
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    sortOrder: 8,
  },
];

const SHARE_SKY_WHATSAPP_URL = `https://wa.me/?text=${encodeURIComponent(
  'DOMINION SKY - Nagaland Digital Showcase\nExplore events, Naga feast catering, fresh local produce, MyShop, custom cakes, digital greetings, and the 3D Map.\n\nVisit: https://sky.hornbillaistudio.in'
)}`;

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<DeckFilterCategory>('All');
  const [pageScrollProgress, setPageScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [liveFeedMode, setLiveFeedMode] = useState(false);
  const [liveHeroBanners, setLiveHeroBanners] = useState<SkyBroadcastItem[]>([]);
  const [liveCampaignCards, setLiveCampaignCards] = useState<SkyBroadcastItem[]>([]);
  const [liveSocialReels, setLiveSocialReels] = useState<SocialShoutoutItem[]>([]);
  const [heroBannersConfigured, setHeroBannersConfigured] = useState(false);
  const [liveUnifiedHeroSlides, setLiveUnifiedHeroSlides] = useState<PublicHeroBannerSlide[]>([]);
  const [heroIntervalMs, setHeroIntervalMs] = useState<number>(HERO_DEFAULT_INTERVAL_MS);
  const [launchHubConfigured, setLaunchHubConfigured] = useState(false);
  const [liveLaunchHubCards, setLiveLaunchHubCards] = useState<PublicLaunchHubCard[]>([]);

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
        if (!data || typeof data !== 'object') return;
        if (Array.isArray(data.items)) {
          const normalized = normalizeLiveFeedItems(data.items as Record<string, unknown>[]);
          setLiveHeroBanners(normalized.heroBanners);
          setLiveCampaignCards(normalized.campaignCards);
          setLiveSocialReels(normalized.socialReels);
          setLiveFeedMode(true);
        }
        if (data.hero_banners_configured === true) {
          setLiveUnifiedHeroSlides(normalizeHeroBanners(data.hero_banners));
          setHeroIntervalMs(clampHeroIntervalMs(data.hero_interval_ms));
          setHeroBannersConfigured(true);
        } else {
          setHeroBannersConfigured(false);
        }
        if (data.launch_hub_configured === true) {
          setLiveLaunchHubCards(normalizeLaunchHubCards(data.launch_hub));
          setLaunchHubConfigured(true);
        } else {
          setLaunchHubConfigured(false);
        }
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

  const legacyHeroBroadcasts = liveFeedMode ? liveHeroBanners : staticBroadcasts;
  const deckBroadcasts = liveFeedMode ? liveCampaignCards : staticBroadcasts;
  const heroSlides = useMemo(
    () =>
      heroBannersConfigured
        ? liveUnifiedHeroSlides
        : broadcastsToHeroSlides(legacyHeroBroadcasts),
    [heroBannersConfigured, liveUnifiedHeroSlides, legacyHeroBroadcasts]
  );
  const launchHubVentures = launchHubConfigured
    ? liveLaunchHubCards
    : FALLBACK_LAUNCH_HUB_CARDS;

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

  const marqueeItems =
    legacyHeroBroadcasts.length > 0 ? legacyHeroBroadcasts : deckBroadcasts;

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
              Public Broadcast &amp; Ecosystem Showcase for Nagaland.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] text-sm font-bold text-[#14532D] not-italic">
            <Megaphone className="w-4 h-4 shrink-0" />
            <span>Official Broadcasts</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
        {/* 1. Unified 10-Slot Horizontal Hero Banner Carousel */}
        <BillboardHero
          slides={heroSlides}
          intervalMs={heroIntervalMs}
          reducedMotion={reducedMotion}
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

        {/* 4. HQ-Controlled Tribal Harvest & EDEN Launch Hub */}
        <EcosystemBento ventures={launchHubVentures} reducedMotion={reducedMotion} />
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
            <a
              href="mailto:hornbillaistudio@gmail.com?subject=DOMINION%20SKY%20Enquiry"
              className="min-h-[48px] max-w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF7F2] hover:bg-[#F3ECE1] text-base font-semibold text-[#1C1917] break-words not-italic transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0 text-[#0F766E]" />
              <span className="break-all sm:break-normal">Email Us: hornbillaistudio@gmail.com</span>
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
