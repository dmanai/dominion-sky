import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  PauseCircle,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  HERO_DEFAULT_INTERVAL_MS,
  formatIstLaunchDate,
  type PublicHeroBannerSlide,
} from '../lib/skyPublicGate';
import { DiamondSheenOverlay, SKY_THEME_STYLES } from '../lib/skyTheme';

interface BillboardHeroProps {
  slides: PublicHeroBannerSlide[];
  intervalMs?: number;
  reducedMotion?: boolean;
}

export function BillboardHero({
  slides,
  intervalMs = HERO_DEFAULT_INTERVAL_MS,
  reducedMotion: reducedMotionProp,
}: BillboardHeroProps) {
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [swipePaused, setSwipePaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden
  );
  const [timerEpoch, setTimerEpoch] = useState(0);
  const [reducedMotionLocal, setReducedMotionLocal] = useState(false);

  const reducedMotion = reducedMotionProp ?? reducedMotionLocal;

  useEffect(() => {
    if (reducedMotionProp !== undefined || typeof window === 'undefined') return;
    const urlReduced = new URLSearchParams(window.location.search).get('reducedMotion') === '1';
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncReduced = () => setReducedMotionLocal(urlReduced || mediaQuery.matches);
    syncReduced();
    mediaQuery.addEventListener('change', syncReduced);
    return () => mediaQuery.removeEventListener('change', syncReduced);
  }, [reducedMotionProp]);

  // Keep activeIndex in bounds when slides array updates
  useEffect(() => {
    setActiveIndex((prev) => (slides.length === 0 ? 0 : Math.min(prev, slides.length - 1)));
  }, [slides.length]);

  // Pause auto-advance when tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const effectivePaused =
    userPaused || hoverPaused || focusPaused || swipePaused || tabHidden || slides.length <= 1;

  // Auto-advance every intervalMs (default 5000ms), resetting whenever timerEpoch increments
  useEffect(() => {
    if (effectivePaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [effectivePaused, intervalMs, slides.length, timerEpoch]);

  const goToSlide = (idx: number) => {
    if (slides.length === 0) return;
    const next = ((idx % slides.length) + slides.length) % slides.length;
    setActiveIndex(next);
    setTimerEpoch((e) => e + 1);
  };

  const goPrev = () => goToSlide(activeIndex - 1);
  const goNext = () => goToSlide(activeIndex + 1);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    swipeStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    setSwipePaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    setSwipePaused(false);
    if (!start || e.changedTouches.length === 0) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    } else {
      setTimerEpoch((ep) => ep + 1);
    }
  };

  const handleTouchCancel = () => {
    swipeStartRef.current = null;
    setSwipePaused(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || (e.target as HTMLElement).closest('a, button')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    setSwipePaused(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    setSwipePaused(false);
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  if (slides.length === 0) {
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

  const safeIndex = Math.min(activeIndex, slides.length - 1);

  return (
    <section
      aria-labelledby="billboard-hero-heading"
      aria-roledescription="carousel"
      className="relative space-y-3"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
    >
      {/* True Horizontal Sliding Track (overflow-hidden, GPU translateX) */}
      <div
        className="overflow-hidden rounded-3xl touch-pan-y select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handleTouchCancel}
      >
        <div
          className="flex will-change-transform"
          style={{
            transform: `translateX(-${safeIndex * 100}%)`,
            transition: reducedMotion
              ? 'none'
              : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {slides.map((slide, idx) => {
            const theme = SKY_THEME_STYLES[slide.themeKey] || SKY_THEME_STYLES.emerald;
            const isLive = slide.effectiveStatus === 'live';
            const isComingSoon = slide.effectiveStatus === 'coming_soon';
            const isPausedSlide = slide.effectiveStatus === 'paused';
            const isCurrent = idx === safeIndex;
            const formattedLaunchIst = isComingSoon ? formatIstLaunchDate(slide.launchAt) : null;
            const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
              `*${slide.title}*\n${slide.subtitle}\n\nExplore: ${slide.url}`
            )}`;

            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`Slide ${idx + 1} of ${slides.length}: ${slide.title}`}
                aria-hidden={!isCurrent}
                className="w-full shrink-0 p-[1px]"
              >
                <article
                  className={`relative h-full overflow-hidden rounded-3xl border ${
                    isPausedSlide ? 'border-dashed' : ''
                  }`}
                  style={{
                    background: isPausedSlide
                      ? 'linear-gradient(145deg, #FAF6F0 0%, #FFFDF9 55%, #F3ECE1 100%)'
                      : isComingSoon
                        ? 'linear-gradient(145deg, #FFFDF9 0%, #FFFBF2 55%, #F9EFE0 100%)'
                        : theme.heroBg,
                    borderColor: isPausedSlide
                      ? '#D6B094'
                      : isComingSoon
                        ? '#E5CFA8'
                        : theme.heroBorder,
                    boxShadow: isComingSoon
                      ? '0 18px 36px -20px rgba(180, 83, 9, 0.24), 0 8px 18px -10px rgba(28, 25, 23, 0.08)'
                      : theme.shadow,
                    color: theme.heroInk,
                  }}
                >
                  <DiamondSheenOverlay
                    stroke={theme.patternStroke}
                    patternId={`hero-diamond-${slide.id}`}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{ background: theme.sheenGradient }}
                  />

                  <div
                    aria-hidden="true"
                    className="sky-specular-rim pointer-events-none absolute top-0 left-0 right-0 h-[1px] z-20"
                  />

                  <div className="relative z-10 p-5 sm:p-8 space-y-5">
                    {/* Top Row: Category Pill + Status Badge + Sponsored + Date */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold not-italic"
                          style={{
                            backgroundColor: theme.pillBg,
                            color: theme.pillInk,
                            borderColor: theme.pillBorder,
                          }}
                        >
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <span>{slide.category || 'DOMINION SKY'}</span>
                        </span>

                        {isLive && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#86EFAC] bg-[#DCFCE7] text-xs font-bold tracking-wide text-[#14532D] uppercase not-italic">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-[#15803D]"
                            />
                            <span>LIVE</span>
                          </span>
                        )}

                        {isComingSoon && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FCD34D] bg-[#FEF3C7] text-xs font-bold tracking-wide text-[#78350F] uppercase not-italic">
                            <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                            <span>COMING SOON</span>
                          </span>
                        )}

                        {isPausedSlide && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FDBA74] bg-[#FFEDD5] text-xs font-bold tracking-wide text-[#9A3412] uppercase not-italic">
                            <PauseCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>PAUSED</span>
                          </span>
                        )}

                        {slide.isSponsored && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-[#E5CFA8] bg-[#FFFDF9] text-sm font-semibold text-[#78350F] not-italic">
                            Sponsored
                          </span>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E7E0D5] bg-[#FFFDF9]/95 text-sm font-semibold text-[#4A3B31] tabular-nums not-italic">
                        <Calendar className="w-4 h-4 shrink-0 text-[#6B4F3B]" />
                        <span>{formattedLaunchIst || slide.publishedLabel || 'Live Now'}</span>
                      </span>
                    </div>

                    {slide.mediaUrl && (
                      <div className="overflow-hidden rounded-2xl border border-[#E7E0D5] bg-[#F3ECE1]">
                        <img
                          src={slide.mediaUrl}
                          alt={slide.title}
                          className="w-full max-h-64 object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-2.5 max-w-3xl">
                      <h2
                        id={isCurrent ? 'billboard-hero-heading' : undefined}
                        className="font-billboard text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#1C1917] break-words not-italic"
                      >
                        {slide.title}
                      </h2>
                      <p className="text-base sm:text-lg leading-relaxed text-[#3F3A36] break-words not-italic">
                        {slide.subtitle}
                      </p>

                      {formattedLaunchIst && (
                        <p className="text-sm sm:text-base font-semibold text-[#78350F] tabular-nums not-italic flex items-center gap-2">
                          <CalendarClock className="w-4 h-4 shrink-0 text-[#B45309]" />
                          <span>Launches {formattedLaunchIst}</span>
                        </p>
                      )}

                      {(isComingSoon || isPausedSlide) && slide.customNote && (
                        <p className="inline-block text-sm leading-snug text-[#5C4033] bg-[#F3ECE1]/90 border border-[#E7E0D5] rounded-xl px-3.5 py-2 break-words not-italic">
                          {slide.customNote}
                        </p>
                      )}
                    </div>

                    {/* Status-Aware Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {isLive && (
                        <a
                          href={slide.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isCurrent ? 0 : -1}
                          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-base font-bold not-italic shadow-sm transition-opacity hover:opacity-92"
                          style={{
                            backgroundColor: theme.ctaBg,
                            color: theme.ctaInk,
                          }}
                        >
                          <span>{slide.ctaLabel || 'Learn More'}</span>
                          <ArrowUpRight className="w-4 h-4 shrink-0" />
                        </a>
                      )}

                      {isComingSoon && (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          tabIndex={-1}
                          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#EFE9DF] text-[#574C44] text-base font-bold not-italic cursor-not-allowed"
                        >
                          <CalendarClock className="w-4 h-4 shrink-0" />
                          <span>Coming Soon</span>
                        </button>
                      )}

                      {isPausedSlide && (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          tabIndex={-1}
                          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#EFE9DF] text-[#574C44] text-base font-bold not-italic cursor-not-allowed"
                        >
                          <PauseCircle className="w-4 h-4 shrink-0" />
                          <span>Paused</span>
                        </button>
                      )}

                      {(isLive || isComingSoon) && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isCurrent ? 0 : -1}
                          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-base font-semibold text-[#1C1917] not-italic transition-colors"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0 text-[#15803D]" />
                          <span>Share on WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Warm Off-White Carousel Control Bar */}
      {slides.length > 1 && (
        <div className="rounded-2xl border border-[#E7E0D5] bg-[#FAF6F0] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          {/* Horizontally Scrollable Slot Pills (1..N) with 5s Progress Fill */}
          <div
            role="tablist"
            aria-label="Hero Banner Slots"
            className="sky-no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto max-w-full"
          >
            {slides.map((slide, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Show slot ${idx + 1} of ${slides.length}: ${slide.title}`}
                  onClick={() => goToSlide(idx)}
                  className={`relative shrink-0 overflow-hidden min-h-[44px] min-w-[44px] px-3 rounded-xl border text-sm font-bold tabular-nums not-italic cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-[#2C221E] text-[#FAF7F2] border-[#2C221E]'
                      : 'bg-[#FFFDF9] text-[#1C1917] border-[#E7E0D5] hover:bg-[#F3ECE1]'
                  }`}
                >
                  <span className="relative z-10">{idx + 1}</span>
                  {isCurrent && !effectivePaused && !reducedMotion && (
                    <span
                      key={`prog-${safeIndex}-${timerEpoch}`}
                      aria-hidden="true"
                      className="sky-hero-progress-bar absolute left-0 right-0 bottom-0 h-[3px] bg-[#E7C98F]"
                      style={{ animationDuration: `${intervalMs}ms` }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm font-semibold text-[#4A3B31] tabular-nums not-italic px-1">
              Slot {safeIndex + 1} / {slides.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setUserPaused((p) => !p);
                setTimerEpoch((e) => e + 1);
              }}
              aria-label={userPaused ? 'Play hero carousel' : 'Pause hero carousel'}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-[#1C1917] not-italic cursor-pointer transition-colors"
            >
              {userPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous hero banner"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-[#1C1917] not-italic cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next hero banner"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#D8CBB8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-[#1C1917] not-italic cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
