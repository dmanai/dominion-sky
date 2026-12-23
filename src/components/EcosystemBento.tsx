import React, { useEffect, useRef, useState } from 'react';
import { Compass, ExternalLink } from 'lucide-react';
import type { SkyAccentTheme } from '../lib/skyPublicGate';
import { SKY_THEME_STYLES } from '../lib/skyTheme';

export interface EcosystemVenture {
  id: string;
  name: string;
  tagline: string;
  url: string;
  badge: string;
  ctaLabel: string;
  accentTheme: SkyAccentTheme;
}

interface EcosystemBentoProps {
  ventures: EcosystemVenture[];
  reducedMotion: boolean;
}

export function EcosystemBento({ ventures, reducedMotion }: EcosystemBentoProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setRevealed(true);
      return;
    }

    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section aria-labelledby="ecosystem-heading" className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#E0E7FF] border border-[#A5B4FC] text-[#312E81]">
            <Compass className="w-4 h-4" />
          </span>
          <h2
            id="ecosystem-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#1C1917] not-italic"
          >
            Tribal Harvest &amp; EDEN Launch Hub
          </h2>
        </div>
        <p className="text-base text-[#4A3B31] not-italic">
          Direct gateways to all {ventures.length} verified public ventures across the DOMINION ecosystem.
        </p>
      </div>

      <div
        ref={gridRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        {ventures.map((venture, idx) => {
          const theme = SKY_THEME_STYLES[venture.accentTheme] || SKY_THEME_STYLES.emerald;
          return (
            <article
              key={venture.id}
              data-revealed={revealed ? 'true' : 'false'}
              className="sky-bento-tile h-full relative overflow-hidden rounded-2xl border border-[#E7E0D5] bg-[#FFFDF9] p-5 flex flex-col justify-between gap-4"
              style={{
                transitionDelay: reducedMotion ? '0ms' : `${idx * 45}ms`,
                boxShadow: '0 10px 24px -16px rgba(28, 25, 23, 0.2)',
              }}
            >
              <div className="space-y-3">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-semibold not-italic"
                  style={{
                    backgroundColor: theme.pillBg,
                    color: theme.pillInk,
                    borderColor: theme.pillBorder,
                  }}
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>{venture.badge}</span>
                </span>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold leading-snug text-[#1C1917] not-italic">
                    {venture.name}
                  </h3>
                  <p className="text-base leading-relaxed text-[#44403C] not-italic">
                    {venture.tagline}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F3ECE1] mt-auto">
                <a
                  href={venture.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-base font-bold not-italic transition-opacity hover:opacity-92"
                  style={{
                    backgroundColor: theme.ctaBg,
                    color: theme.ctaInk,
                  }}
                >
                  <span>{venture.ctaLabel}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
