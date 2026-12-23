import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, Share2 } from 'lucide-react';
import rawShoutouts from '../data/social-shoutouts.json';
import {
  normalizeDisplayText,
  sanitizeSocialShoutouts,
  type SkyAccentTheme,
  type SocialPlatform,
  type SocialShoutoutItem,
} from '../lib/skyPublicGate';
import { DiamondSheenOverlay, SKY_THEME_STYLES } from '../lib/skyTheme';

interface PlatformMeta {
  label: string;
  accentTheme: SkyAccentTheme;
  ctaLabel: string;
}

const PLATFORM_META: Record<SocialPlatform, PlatformMeta> = {
  youtube: {
    label: 'YouTube',
    accentTheme: 'crimson',
    ctaLabel: 'Watch Reel',
  },
  instagram: {
    label: 'Instagram',
    accentTheme: 'magenta',
    ctaLabel: 'View Reel',
  },
  facebook: {
    label: 'Facebook',
    accentTheme: 'violet',
    ctaLabel: 'Open Post',
  },
  whatsapp: {
    label: 'WhatsApp',
    accentTheme: 'emerald',
    ctaLabel: 'Share Now',
  },
};

const PLATFORM_FILTERS: Array<'all' | SocialPlatform> = [
  'all',
  'youtube',
  'instagram',
  'facebook',
  'whatsapp',
];

function PlatformIcon({ platform }: { platform: SocialPlatform }) {
  switch (platform) {
    case 'youtube':
      return (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.19 28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.42-4.81ZM10 15.25V8.75L15.6 12 10 15.25Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          aria-hidden="true"
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="18" height="18" x="3" y="3" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'facebook':
      return (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.24-1.46 1.5-1.46h1.6V4.45c-.28-.04-1.23-.12-2.34-.12-2.32 0-3.9 1.42-3.9 4.02v2.15H8v3h2.36V21h3.14Z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg
          aria-hidden="true"
          className="w-4 h-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        </svg>
      );
  }
}

interface SocialShoutoutsProps {
  liveReels?: SocialShoutoutItem[];
  isLiveFeedMode?: boolean;
}

export function SocialShoutouts({ liveReels, isLiveFeedMode = false }: SocialShoutoutsProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | SocialPlatform>('all');
  const stripRef = useRef<HTMLDivElement>(null);

  const shoutouts = useMemo<SocialShoutoutItem[]>(() => {
    if (isLiveFeedMode) return liveReels || [];
    return sanitizeSocialShoutouts(rawShoutouts as unknown as Record<string, unknown>[]);
  }, [isLiveFeedMode, liveReels]);

  const visibleShoutouts = useMemo(() => {
    if (selectedPlatform === 'all') return shoutouts;
    return shoutouts.filter((item) => item.platform === selectedPlatform);
  }, [shoutouts, selectedPlatform]);

  if (shoutouts.length === 0 && !isLiveFeedMode) return null;

  const scrollStrip = (dir: -1 | 1) => {
    const el = stripRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="social-shoutouts-heading" className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#FCD34D] text-[#78350F]">
              <Share2 className="w-4 h-4" />
            </span>
            <h2
              id="social-shoutouts-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#1C1917] not-italic"
            >
              Featured Socials &amp; Shoutouts
            </h2>
          </div>
          <p className="text-base text-[#4A3B31] not-italic">
            Creator spotlights, partner reels, and official DOMINION social channels.
          </p>
        </div>

        <div className="flex items-center gap-2 min-w-0 max-w-full">
          {/* Single-row horizontal mobile filter pills */}
          <div
            aria-label="Social Platform Filter"
            className="sky-no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto max-w-full pb-0.5"
          >
            {PLATFORM_FILTERS.map((platform) => {
              const active = selectedPlatform === platform;
              const label = platform === 'all' ? 'All' : PLATFORM_META[platform].label;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setSelectedPlatform(platform)}
                  className={`shrink-0 whitespace-nowrap min-h-[48px] px-4 py-2 rounded-xl border text-base font-semibold not-italic cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#2C221E] text-[#FAF7F2] border-[#2C221E] shadow-sm'
                      : 'bg-[#FFFDF9] text-[#1C1917] border-[#E7E0D5] hover:bg-[#F3ECE1]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {visibleShoutouts.length > 1 && (
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll reels left"
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E7E0D5] bg-[#FFFDF9] text-[#1C1917] hover:bg-[#F3ECE1] cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll reels right"
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E7E0D5] bg-[#FFFDF9] text-[#1C1917] hover:bg-[#F3ECE1] cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 9:16 Warm Parchment Reel Strip or Compact 1-Line Empty State */}
      {visibleShoutouts.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E0D5] bg-[#FAF6F0] px-5 py-3.5 text-center text-base font-medium text-[#4A3B31] not-italic">
          No published social shoutouts yet — new creator spotlights will appear here automatically.
        </div>
      ) : (
        <div
          ref={stripRef}
          className="sky-no-scrollbar flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory py-2 px-1"
        >
          {visibleShoutouts.map((item) => {
            const meta = PLATFORM_META[item.platform];
            const theme = SKY_THEME_STYLES[item.accentTheme || meta.accentTheme];
            const title = normalizeDisplayText(item.title);
            const subtitle = normalizeDisplayText(item.subtitle);
            const badge = item.badge ? normalizeDisplayText(item.badge) : meta.label;

            return (
              <article
                key={item.id}
                className="sky-reel-card group relative snap-start shrink-0 w-[260px] sm:w-[280px] aspect-[9/16] rounded-3xl overflow-hidden border flex flex-col justify-between p-4"
                style={{
                  background: theme.heroBg,
                  borderColor: theme.heroBorder,
                  boxShadow: theme.shadow,
                }}
              >
                <DiamondSheenOverlay
                  stroke={theme.patternStroke}
                  patternId={`reel-diamond-${item.id}`}
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-semibold truncate max-w-[78%] not-italic"
                    style={{
                      backgroundColor: theme.pillBg,
                      color: theme.pillInk,
                      borderColor: theme.pillBorder,
                    }}
                  >
                    <PlatformIcon platform={item.platform} />
                    <span className="truncate">{badge}</span>
                  </span>
                  {item.isSponsored && (
                    <span className="px-2.5 py-0.5 rounded-full border border-[#E5CFA8] bg-[#FFFDF9] text-sm font-semibold text-[#78350F] not-italic">
                      Ad
                    </span>
                  )}
                </div>

                {item.mediaUrl ? (
                  <div className="relative z-10 overflow-hidden rounded-2xl border border-[#E7E0D5] bg-[#F3ECE1] flex-1 my-3 min-h-[140px]">
                    <img
                      src={item.mediaUrl}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center py-4">
                    <div
                      className="w-14 h-14 rounded-full flex items-center justify-center border border-[#E7E0D5] bg-[#FFFDF9] shadow-sm transition-transform group-hover:scale-105"
                      style={{ color: theme.ctaBg }}
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                    <span className="mt-2.5 text-sm font-semibold text-[#4A3B31] not-italic">
                      {meta.label} Spotlight
                    </span>
                  </div>
                )}

                <div className="relative z-10 space-y-2.5 bg-[#FFFDF9]/95 border border-[#E7E0D5] rounded-2xl p-3.5">
                  <h3 className="text-lg font-bold leading-snug text-[#1C1917] line-clamp-2 break-words not-italic">
                    {title}
                  </h3>
                  <p className="text-base leading-snug text-[#44403C] line-clamp-3 break-words not-italic">
                    {subtitle}
                  </p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-base font-bold not-italic transition-opacity hover:opacity-92"
                    style={{
                      backgroundColor: theme.ctaBg,
                      color: theme.ctaInk,
                    }}
                  >
                    <span>{meta.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
