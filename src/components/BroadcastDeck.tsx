import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Megaphone,
  MessageCircle,
} from 'lucide-react';
import { normalizeDisplayText, type SkyBroadcastItem } from '../lib/skyPublicGate';
import { DiamondSheenOverlay, type SkyThemeConfig } from '../lib/skyTheme';

export type DeckFilterCategory =
  | 'All'
  | 'Digital Products'
  | 'Customer Ads'
  | 'Tribal Harvest'
  | 'EDEN Ventures';

export const DECK_FILTER_CATEGORIES: ReadonlyArray<DeckFilterCategory> = [
  'All',
  'Digital Products',
  'Customer Ads',
  'Tribal Harvest',
  'EDEN Ventures',
];

export function matchesDeckFilter(item: SkyBroadcastItem, filter: DeckFilterCategory): boolean {
  if (filter === 'All') return true;
  const hay = `${item.division} ${item.title} ${item.summary} ${item.category}`.toLowerCase();

  switch (filter) {
    case 'Digital Products':
      return (
        hay.includes('map') ||
        hay.includes('myshop') ||
        hay.includes('greeting') ||
        hay.includes('studio') ||
        hay.includes('digital') ||
        hay.includes('live.hornbill') ||
        hay.includes('feavi')
      );
    case 'Customer Ads':
      return Boolean(item.isSponsored) || hay.includes('sponsored') || hay.includes('partner ad');
    case 'Tribal Harvest':
      return hay.includes('tribal harvest') || hay.includes('catering') || hay.includes('feast');
    case 'EDEN Ventures':
      return (
        hay.includes('dominion events') ||
        hay.includes('first pick') ||
        hay.includes('cooperative') ||
        hay.includes('eden') ||
        hay.includes('events')
      );
    default:
      return true;
  }
}

interface BroadcastDeckProps {
  broadcasts: SkyBroadcastItem[];
  selectedCategory: DeckFilterCategory;
  onSelectCategory: (cat: DeckFilterCategory) => void;
  getTheme: (division: string, accentTheme?: SkyBroadcastItem['accentTheme']) => SkyThemeConfig;
  reducedMotion: boolean;
}

export function BroadcastDeck({
  broadcasts,
  selectedCategory,
  onSelectCategory,
  getTheme,
  reducedMotion,
}: BroadcastDeckProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ left: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [selectedCategory, reducedMotion]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    let rafId = 0;
    const syncActiveCard = () => {
      rafId = 0;
      const scrollerRect = scroller.getBoundingClientRect();
      const center = scrollerRect.left + scrollerRect.width * 0.5;
      let bestIdx = 0;
      let bestDist = Infinity;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.left + rect.width * 0.5;
        const dist = Math.abs(cardCenter - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveIndex(bestIdx);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncActiveCard);
    };

    syncActiveCard();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [broadcasts.length]);

  const scrollToCard = (index: number) => {
    const clamped = Math.max(0, Math.min(broadcasts.length - 1, index));
    const el = cardRefs.current[clamped];
    const scroller = scrollerRef.current;
    if (!el || !scroller) return;
    const targetLeft = el.offsetLeft - (scroller.clientWidth - el.clientWidth) * 0.5;
    scroller.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
    setActiveIndex(clamped);
  };

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || (e.target as HTMLElement).closest('a, button')) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: scroller.scrollLeft,
      moved: false,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !scrollerRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
  };

  const handleDragEnd = () => {
    dragRef.current.active = false;
  };

  return (
    <section aria-labelledby="broadcasts-heading" className="space-y-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] text-[#14532D]">
                <Megaphone className="w-4 h-4" />
              </span>
              <h2
                id="broadcasts-heading"
                className="font-display text-2xl font-bold tracking-tight text-[#1C1917] not-italic"
              >
                Official Broadcasts &amp; Campaigns
              </h2>
            </div>
            <p className="text-base text-[#4A3B31] not-italic">
              Browse approved announcements and seasonal campaigns across DOMINION.
            </p>
          </div>

          {broadcasts.length > 1 && (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm font-semibold text-[#4A3B31] tabular-nums mr-1">
                {activeIndex + 1} / {broadcasts.length}
              </span>
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex - 1)}
                disabled={activeIndex <= 0}
                aria-label="Previous broadcast card"
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E7E0D5] bg-[#FFFDF9] text-[#1C1917] hover:bg-[#F3ECE1] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToCard(activeIndex + 1)}
                disabled={activeIndex >= broadcasts.length - 1}
                aria-label="Next broadcast card"
                className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-[#E7E0D5] bg-[#FFFDF9] text-[#1C1917] hover:bg-[#F3ECE1] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Category Filter Pills (single-row scroll on narrow mobile, upright 16px+) */}
        <div
          role="tablist"
          aria-label="Broadcast Category Filter"
          className="sky-no-scrollbar flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto pb-1 max-w-full"
        >
          {DECK_FILTER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(category)}
                className={`shrink-0 whitespace-nowrap min-h-[48px] px-4 py-2 rounded-xl border text-base font-semibold not-italic cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#2C221E] text-[#FAF7F2] border-[#2C221E] shadow-sm'
                    : 'bg-[#FFFDF9] text-[#1C1917] border-[#E7E0D5] hover:bg-[#F3ECE1]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal 3D Coverflow Deck or Compact 1-Line Empty State */}
      {broadcasts.length === 0 ? (
        <div className="rounded-2xl border border-[#E7E0D5] bg-[#FAF6F0] px-5 py-3.5 text-center text-base font-medium text-[#4A3B31] not-italic">
          No published campaigns in {selectedCategory} right now — check back soon.
        </div>
      ) : (
        <div className="sky-coverflow-stage relative">
          <div
            ref={scrollerRef}
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            onPointerLeave={handleDragEnd}
            className="sky-no-scrollbar flex items-stretch gap-5 overflow-x-auto snap-x snap-mandatory py-5 px-2 sm:px-[calc(50%-210px)] cursor-grab active:cursor-grabbing"
          >
            {broadcasts.map((item, idx) => {
              const theme = getTheme(item.division, item.accentTheme);
              const offset = idx - activeIndex;
              const isCenter = offset === 0;
              const rotateY = reducedMotion ? 0 : offset === 0 ? 0 : offset < 0 ? 8 : -8;
              const scale = reducedMotion ? 1 : isCenter ? 1.02 : 0.94;
              const opacity = reducedMotion ? 1 : isCenter ? 1 : 0.82;

              const title = normalizeDisplayText(item.title);
              const summary = normalizeDisplayText(item.summary);
              const ctaLabel = normalizeDisplayText(item.ctaLabel || 'Open');
              const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
                `*${title}*\n${summary}\n\nExplore: ${item.ctaUrl}`
              )}`;

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => {
                    if (!dragRef.current.moved && !isCenter) {
                      scrollToCard(idx);
                    }
                  }}
                  className="sky-coverflow-card snap-center shrink-0 w-[86vw] max-w-[420px] sm:w-[420px]"
                  style={{
                    transform: `perspective(1200px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: isCenter ? 20 : 10,
                  }}
                >
                  <article
                    className="relative h-full overflow-hidden rounded-2xl border bg-[#FFFDF9] flex flex-col justify-between p-5 gap-4"
                    style={{
                      borderColor: theme.heroBorder,
                      boxShadow: isCenter
                        ? theme.shadow
                        : '0 10px 24px -18px rgba(28, 25, 23, 0.22)',
                    }}
                  >
                    <DiamondSheenOverlay
                      stroke={theme.patternStroke}
                      patternId={`deck-diamond-${item.id}`}
                    />

                    <div className="relative z-10 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center px-3 py-1 rounded-full border text-sm font-semibold not-italic"
                          style={{
                            backgroundColor: theme.pillBg,
                            color: theme.pillInk,
                            borderColor: theme.pillBorder,
                          }}
                        >
                          {item.division || item.category}
                        </span>
                        <div className="flex items-center gap-2">
                          {item.isSponsored && (
                            <span className="px-2.5 py-0.5 rounded-full border border-[#E5CFA8] bg-[#FFFDF9] text-sm font-semibold text-[#78350F] not-italic">
                              Sponsored
                            </span>
                          )}
                          {item.publishedAt && (
                            <span className="text-sm font-medium text-[#4A3B31] tabular-nums not-italic">
                              {item.publishedAt}
                            </span>
                          )}
                        </div>
                      </div>

                      {item.mediaUrl && (
                        <div className="overflow-hidden rounded-xl border border-[#E7E0D5] bg-[#F3ECE1]">
                          <img
                            src={item.mediaUrl}
                            alt={title}
                            className="w-full h-44 object-cover"
                          />
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <h3 className="text-xl font-bold leading-snug text-[#1C1917] break-words not-italic">
                          {title}
                        </h3>
                        <p className="text-base leading-relaxed text-[#44403C] line-clamp-3 break-words not-italic">
                          {summary}
                        </p>
                      </div>
                    </div>

                    <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E7E0D5]">
                      <a
                        href={item.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-base font-bold not-italic transition-opacity hover:opacity-92"
                        style={{
                          backgroundColor: theme.ctaBg,
                          color: theme.ctaInk,
                        }}
                      >
                        <span>{ctaLabel}</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl border border-[#D8CBB8] bg-[#FAF6F0] hover:bg-[#F3ECE1] text-base font-semibold text-[#1C1917] not-italic transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0 text-[#15803D]" />
                        <span>Share</span>
                      </a>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          {broadcasts.length > 1 && (
            <div className="flex items-center justify-center gap-1 pt-1">
              {broadcasts.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Focus broadcast ${idx + 1}: ${item.division}`}
                  onClick={() => scrollToCard(idx)}
                  className="min-h-[44px] min-w-[32px] inline-flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex ? 'w-8 bg-[#2C221E]' : 'w-2.5 bg-[#D8CBB8] hover:bg-[#A89882]'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
