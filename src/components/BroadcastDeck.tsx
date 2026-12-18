import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Megaphone,
  MessageCircle,
} from 'lucide-react';
import type { SkyBroadcastItem } from '../lib/skyPublicGate';
import type { VentureTheme } from './BillboardHero';

interface BroadcastDeckProps {
  broadcasts: SkyBroadcastItem[];
  selectedCategory: 'All' | SkyBroadcastItem['category'];
  categories: ReadonlyArray<'All' | SkyBroadcastItem['category']>;
  onSelectCategory: (cat: 'All' | SkyBroadcastItem['category']) => void;
  getTheme: (division: string) => VentureTheme;
  reducedMotion: boolean;
}

export function BroadcastDeck({
  broadcasts,
  selectedCategory,
  categories,
  onSelectCategory,
  getTheme,
  reducedMotion,
}: BroadcastDeckProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tabWrapRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 180,
    y: 120,
    active: false,
  });
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  // Measure active filter tab for animated sliding pill
  useEffect(() => {
    const updatePill = () => {
      const btn = tabBtnRefs.current[selectedCategory];
      const wrap = tabWrapRef.current;
      if (!btn || !wrap) return;
      setPillStyle({
        left: btn.offsetLeft,
        width: btn.offsetWidth,
        ready: true,
      });
    };

    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [selectedCategory]);

  // Reset to first card when category changes
  useEffect(() => {
    setActiveIndex(0);
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ left: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [selectedCategory, reducedMotion]);

  // Track centered card during scroll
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
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncActiveCard);
      }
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
              <Megaphone className="w-4 h-4" />
            </span>
            <h2
              id="broadcasts-heading"
              className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white"
            >
              Official Broadcasts &amp; Campaigns
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400">
            Swipe or use arrows to browse the 3D Coverflow deck of approved DOMINION announcements.
          </p>
        </div>

        {/* Filter Tabs with Animated Sliding Active Pill */}
        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div
            ref={tabWrapRef}
            role="tablist"
            aria-label="Broadcast Category Filter"
            className="relative inline-flex items-center p-1 rounded-2xl bg-slate-900/80 border border-white/10 backdrop-blur-md"
          >
            {pillStyle.ready && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 bottom-1 rounded-xl bg-gradient-to-r from-cyan-500/30 via-emerald-500/25 to-amber-500/30 border border-cyan-400/50 shadow-[0_0_16px_rgba(34,211,238,0.22)]"
                style={{
                  width: `${pillStyle.width}px`,
                  transform: `translate3d(${pillStyle.left - 4}px, 0, 0)`,
                  transition: reducedMotion
                    ? 'none'
                    : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), width 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            )}
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  ref={(el) => {
                    tabBtnRefs.current[category] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectCategory(category)}
                  className={`relative z-10 min-h-[40px] px-3.5 sm:px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Desktop Prev / Next Arrows */}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex - 1)}
              disabled={activeIndex <= 0}
              aria-label="Previous broadcast card"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-900/80 border border-white/15 text-slate-200 hover:border-cyan-400/50 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToCard(activeIndex + 1)}
              disabled={activeIndex >= broadcasts.length - 1}
              aria-label="Next broadcast card"
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-slate-900/80 border border-white/15 text-slate-200 hover:border-cyan-400/50 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scroll-Snap 3D Perspective Coverflow Deck */}
      {broadcasts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0B1221]/80 p-8 text-center text-sm text-slate-400">
          No published campaigns in this category right now. Check back soon for new DOMINION updates.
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
          className="sky-no-scrollbar flex items-stretch gap-5 overflow-x-auto snap-x snap-mandatory py-6 px-4 sm:px-[calc(50%-220px)] cursor-grab active:cursor-grabbing"
        >
          {broadcasts.map((item, idx) => {
            const theme = getTheme(item.division);
            const offset = idx - activeIndex;
            const isCenter = offset === 0;
            const rotateY = reducedMotion ? 0 : offset === 0 ? 0 : offset < 0 ? 11 : -11;
            const scale = reducedMotion ? 1 : isCenter ? 1.03 : 0.93;
            const opacity = reducedMotion ? 1 : isCenter ? 1 : 0.72;

            const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
              `*${item.title}*\n${item.summary}\n\n${item.ctaUrl}`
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
                onPointerMove={(e) => {
                  if (!isCenter || reducedMotion || e.pointerType === 'touch') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  setSpotlight({
                    x: Math.round(e.clientX - rect.left),
                    y: Math.round(e.clientY - rect.top),
                    active: true,
                  });
                }}
                onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
                className="sky-coverflow-card relative snap-center shrink-0 w-[84vw] max-w-[440px] sm:w-[440px] rounded-2xl p-[1px]"
                style={{
                  transform: `perspective(1200px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: isCenter ? 20 : 10,
                  background: isCenter
                    ? spotlight.active && !reducedMotion
                      ? `radial-gradient(260px circle at ${spotlight.x}px ${spotlight.y}px, ${theme.secondaryHex}, rgba(255,255,255,0.22) 60%, rgba(255,255,255,0.08))`
                      : `linear-gradient(135deg, ${theme.secondaryHex}88, rgba(255,255,255,0.18) 50%, ${theme.accentHex}66)`
                    : 'rgba(255,255,255,0.1)',
                  boxShadow: isCenter ? `0 24px 54px -16px ${theme.glowRgba}` : 'none',
                }}
              >
                <article className="h-full overflow-hidden rounded-[15px] bg-[#0B1221]/95 backdrop-blur-xl flex flex-col justify-between">
                  {/* Illuminated Venture Header Band */}
                  <div
                    className="font-mono px-5 py-3 text-white flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold"
                    style={{ background: theme.gradient }}
                  >
                    <span className="uppercase tracking-wider inline-flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full bg-white"
                        style={{ boxShadow: '0 0 8px rgba(255,255,255,0.9)' }}
                      />
                      <span>
                        {item.division} · {item.category}
                      </span>
                    </span>
                    <span className="text-white/90 font-medium inline-flex items-center gap-2">
                      {item.isSponsored && (
                        <span className="px-2 py-0.5 rounded-full bg-black/35 border border-white/25 text-[10px] font-semibold uppercase tracking-wider">
                          Sponsored
                        </span>
                      )}
                      <span>{item.publishedAt}</span>
                    </span>
                  </div>

                  {item.mediaUrl && (
                    <div className="mx-5 mt-4 overflow-hidden rounded-xl border border-white/15 bg-black/30">
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        className="w-full h-40 object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <h3 className="font-billboard text-xl sm:text-2xl font-bold uppercase text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">{item.summary}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <a
                        href={item.ctaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-[#070B14] text-xs font-extrabold tracking-wide transition"
                      >
                        <span>{item.ctaLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-emerald-400/35 text-emerald-300 text-xs font-bold tracking-wide transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Share on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Deck Indicator Dots */}
        {broadcasts.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 pt-1">
            {broadcasts.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Focus broadcast ${idx + 1}: ${item.division}`}
                onClick={() => scrollToCard(idx)}
                className="min-h-[36px] min-w-[28px] inline-flex items-center justify-center cursor-pointer"
              >
                <span
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex ? 'w-7 bg-cyan-400' : 'w-2 bg-white/25 hover:bg-white/45'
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
