import React, { useEffect, useRef, useState } from 'react';
import { CalendarClock, Compass, ExternalLink, PauseCircle } from 'lucide-react';
import { formatIstLaunchDate, type PublicLaunchHubCard } from '../lib/skyPublicGate';
import { SKY_THEME_STYLES } from '../lib/skyTheme';

interface EcosystemBentoProps {
  ventures: PublicLaunchHubCard[];
  reducedMotion: boolean;
}

export function EcosystemBento({ ventures, reducedMotion }: EcosystemBentoProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reducedMotion || ventures.length === 0) {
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
  }, [reducedMotion, ventures.length]);

  const subtitleText =
    ventures.length === 0
      ? 'Tribal Harvest & EDEN ecosystem venture directory.'
      : `Direct gateways to ${ventures.length} ${
          ventures.length === 1 ? 'public venture' : 'public ventures'
        } across the DOMINION ecosystem.`;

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
        <p className="text-base text-[#4A3B31] tabular-nums not-italic">{subtitleText}</p>
      </div>

      {ventures.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E0D5] bg-[#FAF6F0] px-5 py-3.5 text-center text-base font-medium text-[#4A3B31] not-italic">
          Launch hub updates are being prepared.
        </div>
      ) : (
        <div
          ref={gridRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
        >
          {ventures.map((venture, idx) => {
            const theme = SKY_THEME_STYLES[venture.themeKey] || SKY_THEME_STYLES.emerald;
            const status = venture.effectiveStatus;
            const isLive = status === 'live';
            const isComingSoon = status === 'coming_soon';
            const isPaused = status === 'paused';
            const formattedLaunchIst = isComingSoon
              ? formatIstLaunchDate(venture.launchAt)
              : null;

            const cardClass = isPaused
              ? 'sky-bento-tile h-full relative overflow-hidden rounded-2xl border border-dashed border-[#D6B094] bg-[#FAF6F0] p-5 flex flex-col justify-between gap-4'
              : isComingSoon
                ? 'sky-bento-tile h-full relative overflow-hidden rounded-2xl border border-[#E5CFA8] bg-gradient-to-b from-[#FFFDF9] to-[#FFFBF2] p-5 flex flex-col justify-between gap-4'
                : 'sky-bento-tile h-full relative overflow-hidden rounded-2xl border border-[#E7E0D5] bg-[#FFFDF9] p-5 flex flex-col justify-between gap-4';

            return (
              <article
                key={venture.id}
                data-revealed={revealed ? 'true' : 'false'}
                className={cardClass}
                style={{
                  transitionDelay: reducedMotion ? '0ms' : `${idx * 45}ms`,
                  boxShadow: isComingSoon
                    ? '0 12px 26px -18px rgba(180, 83, 9, 0.28)'
                    : '0 10px 24px -16px rgba(28, 25, 23, 0.2)',
                }}
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-semibold not-italic"
                      style={{
                        backgroundColor: theme.pillBg,
                        color: theme.pillInk,
                        borderColor: theme.pillBorder,
                      }}
                    >
                      <Compass className="w-3.5 h-3.5 shrink-0" />
                      <span>{venture.category}</span>
                    </span>

                    {isLive && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#86EFAC] bg-[#DCFCE7] text-xs font-bold tracking-wide text-[#14532D] uppercase not-italic">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#15803D]"
                        />
                        <span>LIVE</span>
                      </span>
                    )}

                    {isComingSoon && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#FCD34D] bg-[#FEF3C7] text-xs font-bold tracking-wide text-[#78350F] uppercase not-italic">
                        <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                        <span>COMING SOON</span>
                      </span>
                    )}

                    {isPaused && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#FDBA74] bg-[#FFEDD5] text-xs font-bold tracking-wide text-[#9A3412] uppercase not-italic">
                        <PauseCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>PAUSED</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <h3 className="text-lg font-bold leading-snug text-[#1C1917] break-words not-italic">
                      {venture.title}
                    </h3>
                    <p className="text-base leading-relaxed text-[#44403C] break-words not-italic">
                      {venture.description}
                    </p>
                  </div>

                  {formattedLaunchIst && (
                    <p className="text-sm font-semibold text-[#78350F] tabular-nums not-italic flex items-start gap-1.5">
                      <CalendarClock className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
                      <span>Launches {formattedLaunchIst}</span>
                    </p>
                  )}

                  {(isComingSoon || isPaused) && venture.customNote && (
                    <p className="text-sm leading-snug text-[#5C4033] bg-[#F3ECE1]/80 border border-[#E7E0D5] rounded-xl px-3 py-2 break-words not-italic">
                      {venture.customNote}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#F3ECE1] mt-auto">
                  {isLive ? (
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
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-disabled="true"
                      className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#D8CBB8] bg-[#EFE9DF] text-[#574C44] text-base font-bold not-italic cursor-not-allowed"
                    >
                      {isComingSoon ? (
                        <>
                          <CalendarClock className="w-4 h-4 shrink-0" />
                          <span>Coming Soon</span>
                        </>
                      ) : (
                        <>
                          <PauseCircle className="w-4 h-4 shrink-0" />
                          <span>Paused</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
