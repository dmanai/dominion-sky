import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Share2 } from 'lucide-react';
import rawShoutouts from '../data/social-shoutouts.json';
import {
  sanitizeSocialShoutouts,
  type SocialPlatform,
  type SocialShoutoutItem,
} from '../lib/skyPublicGate';

interface PlatformMeta {
  label: string;
  accentHex: string;
  ctaLabel: string;
}

const PLATFORM_META: Record<SocialPlatform, PlatformMeta> = {
  youtube: {
    label: 'YouTube',
    accentHex: '#B91C1C',
    ctaLabel: 'Watch on YouTube',
  },
  instagram: {
    label: 'Instagram',
    accentHex: '#9D174D',
    ctaLabel: 'View on Instagram',
  },
  facebook: {
    label: 'Facebook',
    accentHex: '#0284C7',
    ctaLabel: 'Open on Facebook',
  },
  whatsapp: {
    label: 'WhatsApp',
    accentHex: '#2E6F40',
    ctaLabel: 'Join on WhatsApp',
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
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        </svg>
      );
  }
}

export function SocialShoutouts() {
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | SocialPlatform>('all');

  const shoutouts = useMemo<SocialShoutoutItem[]>(
    () => sanitizeSocialShoutouts(rawShoutouts as unknown as Record<string, unknown>[]),
    []
  );

  const visibleShoutouts = useMemo(() => {
    if (selectedPlatform === 'all') return shoutouts;
    return shoutouts.filter((item) => item.platform === selectedPlatform);
  }, [shoutouts, selectedPlatform]);

  if (shoutouts.length === 0) return null;

  return (
    <section aria-labelledby="social-shoutouts-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#2E6F40]" />
            <h2 id="social-shoutouts-heading" className="text-xl sm:text-2xl font-bold text-[#3D2314]">
              Featured Socials &amp; Shoutouts
            </h2>
          </div>
          <p className="text-sm text-[#3D2314]/80">
            Community creator spotlights, partner reels, and official social channels.
          </p>
        </div>

        <div
          aria-label="Social Platform Filter"
          className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2"
        >
          {PLATFORM_FILTERS.map((platform) => {
            const active = selectedPlatform === platform;
            const label = platform === 'all' ? 'All' : PLATFORM_META[platform].label;
            return (
              <button
                key={platform}
                type="button"
                onClick={() => setSelectedPlatform(platform)}
                className={`min-h-[48px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-[#2E6F40] text-white border-[#2E6F40]'
                    : 'bg-[#FFFDF9] text-[#3D2314] border-[#B8965A]/50 hover:bg-[#F3ECE1]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleShoutouts.map((item) => {
          const meta = PLATFORM_META[item.platform];
          return (
            <div key={item.id} className="sky-card-perspective">
              <article className="sky-card-3d h-full overflow-hidden rounded-2xl bg-[#FFFDF9] border border-[#B8965A]/45 flex flex-col justify-between shadow-xs">
                {/* Platform Header Band */}
                <div
                  className="px-4 py-2.5 text-white flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider"
                  style={{ backgroundColor: meta.accentHex }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <PlatformIcon platform={item.platform} />
                    <span>{meta.label}</span>
                  </span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-white/20 text-xs font-bold tracking-wide normal-case">
                      {item.badge}
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#3D2314] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#3D2314]/80 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F3ECE1] border border-[#B8965A]/70 text-xs font-bold text-[#3D2314] transition"
                  >
                    <span>{meta.ctaLabel}</span>
                    <ArrowUpRight className="w-4 h-4" style={{ color: meta.accentHex }} />
                  </a>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
