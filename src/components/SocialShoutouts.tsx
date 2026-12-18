import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, Share2 } from 'lucide-react';
import rawShoutouts from '../data/social-shoutouts.json';
import {
  sanitizeSocialShoutouts,
  type SocialPlatform,
  type SocialShoutoutItem,
} from '../lib/skyPublicGate';

interface PlatformMeta {
  label: string;
  accentHex: string;
  glowRgba: string;
  ringGradient: string;
  ctaLabel: string;
}

const PLATFORM_META: Record<SocialPlatform, PlatformMeta> = {
  youtube: {
    label: 'YouTube',
    accentHex: '#EF4444',
    glowRgba: 'rgba(239, 68, 68, 0.34)',
    ringGradient: 'linear-gradient(135deg, #EF4444 0%, #991B1B 100%)',
    ctaLabel: 'Watch on YouTube',
  },
  instagram: {
    label: 'Instagram',
    accentHex: '#EC4899',
    glowRgba: 'rgba(236, 72, 153, 0.34)',
    ringGradient: 'linear-gradient(135deg, #F59E0B 0%, #EC4899 55%, #8B5CF6 100%)',
    ctaLabel: 'View on Instagram',
  },
  facebook: {
    label: 'Facebook',
    accentHex: '#38BDF8',
    glowRgba: 'rgba(56, 189, 248, 0.32)',
    ringGradient: 'linear-gradient(135deg, #38BDF8 0%, #1D4ED8 100%)',
    ctaLabel: 'Open Community',
  },
  whatsapp: {
    label: 'WhatsApp',
    accentHex: '#10B981',
    glowRgba: 'rgba(16, 185, 129, 0.34)',
    ringGradient: 'linear-gradient(135deg, #34D399 0%, #059669 100%)',
    ctaLabel: 'Share on WhatsApp',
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
    el.scrollBy({ left: dir * 290, behavior: 'smooth' });
  };

  return (
    <section aria-labelledby="social-shoutouts-heading" className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-pink-500/15 border border-pink-400/30 text-pink-300">
              <Share2 className="w-4 h-4" />
            </span>
            <h2
              id="social-shoutouts-heading"
              className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white"
            >
              Featured Socials &amp; Shoutouts
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Vertical 9:16 creator spotlights, partner reels, and official DOMINION social channels.
          </p>
        </div>

        <div className="flex items-center gap-2 min-w-0 max-w-full">
          <div
            aria-label="Social Platform Filter"
            className="sky-no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto p-1 rounded-2xl bg-slate-900/80 border border-white/10 backdrop-blur-md max-w-full"
          >
            {PLATFORM_FILTERS.map((platform) => {
              const active = selectedPlatform === platform;
              const label = platform === 'all' ? 'All' : PLATFORM_META[platform].label;
              return (
                <button
                  key={platform}
                  type="button"
                  onClick={() => setSelectedPlatform(platform)}
                  className={`shrink-0 whitespace-nowrap min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-xl font-mono text-[11px] sm:text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-white/15 text-white border border-white/25 shadow-sm'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll reels left"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-900/80 border border-white/15 text-slate-200 hover:border-white/40 hover:text-white cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll reels right"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-900/80 border border-white/15 text-slate-200 hover:border-white/40 hover:text-white cursor-pointer transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll-Snap 9:16 Vertical Glass Reel Strip */}
      {visibleShoutouts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0B1221]/80 p-8 text-center text-sm text-slate-400">
          No published social shoutouts yet. New creator &amp; partner spotlights will appear here automatically.
        </div>
      ) : (
      <div
        ref={stripRef}
        className="sky-no-scrollbar flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory py-3 px-1"
      >
        {visibleShoutouts.map((item) => {
          const meta = PLATFORM_META[item.platform];
          return (
            <article
              key={item.id}
              className="sky-reel-card group relative snap-start shrink-0 w-[240px] sm:w-[260px] aspect-[9/16] rounded-3xl overflow-hidden bg-white/[0.04] backdrop-blur-xl border border-white/15 flex flex-col justify-between p-4"
              style={{
                boxShadow: `0 18px 40px -18px ${meta.glowRgba}, inset 0 1px 0 rgba(255,255,255,0.22)`,
              }}
            >
              {/* Subtle Ambient Platform Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full blur-2xl opacity-45 group-hover:opacity-75 transition-opacity"
                style={{ background: meta.accentHex }}
              />

              {/* Top Reel Header + Platform Ring */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <span
                    className="p-[2px] rounded-full"
                    style={{
                      background: meta.ringGradient,
                      boxShadow: `0 0 14px ${meta.glowRgba}`,
                    }}
                  >
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#070B14] text-white">
                      <PlatformIcon platform={item.platform} />
                    </span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
                    {meta.label}
                  </span>
                </div>

                {item.badge && (
                  <span className="font-mono px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold text-slate-200">
                    {item.badge}
                  </span>
                )}
              </div>

              {/* Center Visual Reel Stage */}
              {item.mediaUrl ? (
                <div className="relative z-10 my-auto overflow-hidden rounded-2xl border border-white/15 bg-black/30 h-44">
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center py-4">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center border border-white/25 bg-white/10 backdrop-blur-md text-white group-hover:scale-105 transition-transform"
                    style={{ boxShadow: `0 0 28px ${meta.glowRgba}` }}
                  >
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                  <span className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                    9:16 Spotlight
                  </span>
                </div>
              )}

              {/* Bottom Glass Content + CTA */}
              <div className="relative z-10 space-y-3">
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300/90 leading-relaxed line-clamp-3">
                    {item.subtitle}
                  </p>
                </div>

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] w-full inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition"
                >
                  <span>{meta.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" style={{ color: meta.accentHex }} />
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
