import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import type { VentureTheme } from './BillboardHero';

export interface EcosystemVenture {
  id: string;
  name: string;
  tagline: string;
  url: string;
  badge: string;
  spanClass: string;
  featured?: boolean;
}

interface EcosystemBentoProps {
  ventures: EcosystemVenture[];
  getTheme: (name: string) => VentureTheme;
  reducedMotion: boolean;
}

export function EcosystemBento({ ventures, getTheme, reducedMotion }: EcosystemBentoProps) {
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
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <section aria-labelledby="ecosystem-heading" className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300">
            <Sparkles className="w-4 h-4" />
          </span>
          <h2
            id="ecosystem-heading"
            className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white"
          >
            DOMINION Ecosystem Growth Hub
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-400">
          Explore all DOMINION public ventures and the interactive 3D Nagaland discovery map.
        </p>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
        {ventures.map((venture, idx) => {
          const theme = getTheme(venture.name);
          return (
            <div
              key={venture.id}
              data-revealed={revealed ? 'true' : 'false'}
              className={`sky-bento-tile group relative rounded-2xl p-[1px] ${venture.spanClass}`}
              style={{
                transitionDelay: reducedMotion ? '0ms' : `${idx * 60}ms`,
                background: `linear-gradient(135deg, ${theme.secondaryHex}66, rgba(255,255,255,0.14) 55%, ${theme.accentHex}55)`,
              }}
            >
              {/* Ambient Color Glow on Hover */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 -z-10 rounded-2xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300"
                style={{ background: theme.glowRgba }}
              />

              <a
                href={venture.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative h-full min-h-[190px] overflow-hidden rounded-[15px] bg-[#0B1221]/95 backdrop-blur-xl p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors group-hover:bg-[#0E172A]/95"
              >
                {/* Top Illuminated Accent Strip */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] opacity-80"
                  style={{ background: theme.gradient }}
                />

                <div className="flex items-start justify-between gap-3">
                  <span
                    className="font-mono inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border border-white/15 bg-white/5 text-white"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: theme.secondaryHex,
                        boxShadow: `0 0 8px ${theme.secondaryHex}`,
                      }}
                    />
                    <span>{venture.badge}</span>
                  </span>

                  {/* Hover Reveal Arrow Badge */}
                  <span
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 border border-white/15 text-white opacity-70 sm:opacity-0 sm:-translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200"
                    style={{ boxShadow: `0 0 16px ${theme.glowRgba}` }}
                  >
                    <ArrowUpRight className="w-4 h-4" style={{ color: theme.secondaryHex }} />
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3
                    className={`font-display font-extrabold text-white tracking-tight ${
                      venture.featured ? 'text-xl sm:text-2xl' : 'text-lg'
                    }`}
                  >
                    {venture.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                    {venture.tagline}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-bold text-slate-200 pt-1 border-t border-white/10">
                  <span>Visit {venture.name}</span>
                  <span
                    className="inline-flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-0.5"
                    style={{ color: theme.secondaryHex }}
                  >
                    <span>Open Gateway</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
