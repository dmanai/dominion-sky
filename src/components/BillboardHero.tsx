import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { normalizeDisplayText, type SkyBroadcastItem } from '../lib/skyPublicGate';
import { DiamondSheenOverlay, type SkyThemeConfig } from '../lib/skyTheme';

interface BillboardHeroProps {
  broadcasts: SkyBroadcastItem[];
  activeSlide: number;
  isPaused: boolean;
  currentTheme: SkyThemeConfig;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectSlide: (idx: number) => void;
}

export function BillboardHero({
  broadcasts,
  activeSlide,
  isPaused,
  currentTheme,
  onTogglePause,
  onPrev,
  onNext,
  onSelectSlide,
}: BillboardHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [pointer, setPointer] = useState({ nx: 0, ny: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const currentSlide = broadcasts[activeSlide] || broadcasts[0];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlReduced = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReduced = () => setReducedMotion(urlReduced || mediaQuery.matches);
    syncReduced();

    mediaQuery.addEventListener('change', syncReduced);
    return () => mediaQuery.removeEventListener('change', syncReduced);
  }, []);

  if (!currentSlide) {
    return (
      <section aria-labelledby="billboard-hero-heading" className="relative">
        <div
          id="billboard-hero-heading"
          className="rounded-2xl border border-[#E7E0D5] bg-[#FAF6F0] px-5 py-3.5 text-center text-base font-medium text-[#4A3B31] not-italic"
        >
          No hero banners are currently scheduled. Approved announcements appear here automatically.
        </div>
      </section>
    );
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
    setPointer({ nx: Number(nx.toFixed(3)), ny: Number(ny.toFixed(3)) });
  };

  const resetPointer = () => {
    setPointer({ nx: 0, ny: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  const tiltRx = reducedMotion ? 0 : Number((-pointer.ny * 4.5).toFixed(2));
  const tiltRy = reducedMotion ? 0 : Number((pointer.nx * 5.5).toFixed(2));

  const headline = normalizeDisplayText(currentSlide.heroHeadline || currentSlide.title);
  const subtitle = normalizeDisplayText(currentSlide.heroHighlight || currentSlide.summary);
  const dateText = normalizeDisplayText(currentSlide.publishedAt || 'Live Now');
  const ctaLabel = normalizeDisplayText(currentSlide.ctaLabel || 'Learn More');
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `*${headline}*\n${subtitle}\n\nExplore: ${currentSlide.ctaUrl}`
  )}`;

  return (
    <section aria-labelledby="billboard-hero-heading" className="relative space-y-3">
      <div
        ref={stageRef}
        className="sky-billboard-stage touch-pan-y select-none"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <article
          className="sky-billboard-panel group relative overflow-hidden rounded-3xl border"
          style={{
            background: currentTheme.heroBg,
            borderColor: currentTheme.heroBorder,
            boxShadow: currentTheme.shadow,
            color: currentTheme.heroInk,
            transform: `rotateX(${tiltRx}deg) rotateY(${tiltRy}deg)`,
          }}
        >
          <DiamondSheenOverlay
            stroke={currentTheme.patternStroke}
            patternId={`hero-diamond-${currentTheme.id}`}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: currentTheme.sheenGradient }}
          />

          {/* Crisp 1px Specular Highlight Rim */}
          <div
            aria-hidden="true"
            className="sky-specular-rim pointer-events-none absolute top-0 left-0 right-0 h-[1px] z-20"
          />

          <div className="relative z-10 p-5 sm:p-8 space-y-5">
            {/* Pill Badge + Optional Sponsored + Date Badge (1:1 HQ SkyHeroBillboard) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold not-italic"
                  style={{
                    backgroundColor: currentTheme.pillBg,
                    color: currentTheme.pillInk,
                    borderColor: currentTheme.pillBorder,
                  }}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{currentSlide.division || 'DOMINION SKY'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentSlide.category}</span>
                </span>

                {currentSlide.isSponsored && (
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-[#E5CFA8] bg-[#FFFDF9] text-sm font-semibold text-[#78350F] not-italic">
                    Sponsored
                  </span>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E7E0D5] bg-[#FFFDF9]/95 text-sm font-semibold text-[#4A3B31] tabular-nums not-italic">
                <Calendar className="w-4 h-4 shrink-0 text-[#6B4F3B]" />
                <span>{dateText}</span>
              </span>
            </div>

            {currentSlide.mediaUrl && (
              <div className="overflow-hidden rounded-2xl border border-[#E7E0D5] bg-[#F3ECE1]">
                <img
                  src={currentSlide.mediaUrl}
                  alt={headline}
                  className="w-full max-h-64 object-cover"
                />
              </div>
            )}

            <div className="space-y-2.5 max-w-3xl">
              <h2
                key={`headline-${currentSlide.id}`}
                id="billboard-hero-heading"
                className="sky-text-reveal font-billboard text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1C1917] break-words not-italic"
              >
                {headline}
              </h2>
              <p
                key={`highlight-${currentSlide.id}`}
                className="sky-text-reveal text-base sm:text-lg leading-relaxed text-[#3F3A36] break-words not-italic"
                style={reducedMotion ? undefined : { animationDelay: '60ms' }}
              >
                {subtitle}
              </p>
            </div>

            {/* High-Contrast Solid CTAs + 48px Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={currentSlide.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold not-italic shadow-sm transition-opacity hover:opacity-92"
                  style={{
                    backgroundColor: currentTheme.ctaBg,
                    color: currentTheme.ctaInk,
                  }}
                >
                  <span>{ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-base font-semibold text-[#1C1917] not-italic transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0 text-[#15803D]" />
                  <span>Share on WhatsApp</span>
                </a>
              </div>

              {broadcasts.length > 1 && (
                <div className="flex items-center gap-2" aria-label="Billboard Controls">
                  <button
                    type="button"
                    onClick={onTogglePause}
                    aria-label={isPaused ? 'Play billboard rotation' : 'Pause billboard rotation'}
                    className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-[#1C1917] not-italic cursor-pointer transition-colors"
                  >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous campaign slide"
                    className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-[#1C1917] not-italic cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next campaign slide"
                    className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-[#1C1917] not-italic cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {broadcasts.length > 1 && (
              <div
                className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E7E0D5]/80"
              >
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
                        onClick={() => onSelectSlide(idx)}
                        className="min-h-[48px] min-w-[36px] inline-flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className="h-2.5 rounded-full transition-all duration-300"
                          style={{
                            width: isCurrent ? '32px' : '10px',
                            backgroundColor: isCurrent ? currentTheme.ctaBg : '#D8CBB8',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-sm font-semibold text-[#4A3B31] tabular-nums not-italic">
                  {activeSlide + 1} / {broadcasts.length}
                </span>
              </div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
