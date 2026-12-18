import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Pause,
  Play,
} from 'lucide-react';
import type { SkyBroadcastItem } from '../lib/skyPublicGate';

export interface VentureTheme {
  accentHex: string;
  secondaryHex: string;
  glowRgba: string;
  gradient: string;
  pillText: string;
}

interface BillboardHeroProps {
  broadcasts: SkyBroadcastItem[];
  activeSlide: number;
  isPaused: boolean;
  currentTheme: VentureTheme;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectSlide: (idx: number) => void;
}

interface MagneticLinkProps {
  href: string;
  className: string;
  reducedMotion: boolean;
  children: React.ReactNode;
}

function MagneticLink({ href, className, reducedMotion, children }: MagneticLinkProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0, hovered: false });

  const handleMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setOffset({ x: Number(dx.toFixed(2)), y: Number(dy.toFixed(2)), hovered: true });
  };

  const reset = () => setOffset({ x: 0, y: 0, hovered: false });

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      className={`sky-magnetic-btn ${className}`}
      style={
        reducedMotion
          ? undefined
          : {
              transform: offset.hovered
                ? `translate3d(${offset.x}px, ${offset.y}px, 0) scale(1.025)`
                : 'translate3d(0, 0, 0) scale(1)',
            }
      }
    >
      {children}
    </a>
  );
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
  const [scrollProgress, setScrollProgress] = useState(0);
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

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setScrollProgress(0);
      return;
    }

    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const stageCenter = rect.top + rect.height * 0.5;
      const normalized = Math.max(
        -1,
        Math.min(1, (viewportCenter - stageCenter) / Math.max(window.innerHeight, 1))
      );
      setScrollProgress(Number(normalized.toFixed(3)));
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (!currentSlide) {
    return (
      <section aria-labelledby="billboard-hero-heading" className="relative">
        <div className="rounded-3xl border border-white/15 bg-[#0B1221]/90 backdrop-blur-xl p-8 sm:p-10 text-center space-y-2">
          <h2 id="billboard-hero-heading" className="font-display text-xl sm:text-2xl font-bold text-white">
            DOMINION SKY — Live Billboard Stage
          </h2>
          <p className="text-sm text-slate-400">
            No hero banners are currently scheduled. New approved announcements will appear here automatically.
          </p>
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

  const tiltRx = reducedMotion ? 0 : Number((-pointer.ny * 6).toFixed(2));
  const tiltRy = reducedMotion ? 0 : Number((pointer.nx * 7).toFixed(2));

  const sceneTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(pointer.nx * 10).toFixed(1)}px, ${(scrollProgress * 10 + pointer.ny * 6).toFixed(1)}px, 0)`;

  const midTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(pointer.nx * -12).toFixed(1)}px, ${(scrollProgress * 22 + pointer.ny * -8).toFixed(1)}px, 0)`;

  const nearTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(pointer.nx * -22).toFixed(1)}px, ${(scrollProgress * 36 + pointer.ny * -14).toFixed(1)}px, 0)`;

  return (
    <section aria-labelledby="billboard-hero-heading" className="relative space-y-4">
      {/* Dynamic Ambient Glow Behind Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -inset-y-8 -z-10 rounded-[3rem] blur-3xl transition-all duration-700"
        style={{
          background: `radial-gradient(65% 65% at 50% 45%, ${currentTheme.glowRgba}, transparent 74%)`,
        }}
      />

      <div
        ref={stageRef}
        className="sky-billboard-stage touch-pan-y select-none"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        <div
          className="sky-billboard-panel relative overflow-hidden rounded-3xl border border-white/15 p-6 sm:p-10 text-white"
          style={{
            transform: `rotateX(${tiltRx}deg) rotateY(${tiltRy}deg)`,
            boxShadow: `0 32px 72px -18px ${currentTheme.glowRgba}, 0 0 0 1px rgba(255,255,255,0.14)`,
          }}
        >
          {/* Crisp 1px Specular Highlight Top Glass Rim */}
          <div
            aria-hidden="true"
            className="sky-specular-rim pointer-events-none absolute top-0 left-0 right-0 h-[1px] z-30"
          />

          {/* Layer 1 (z-scene): Far Venture Gradient + Luminous Spotlight */}
          <div
            aria-hidden="true"
            className="sky-layer-scene pointer-events-none absolute -inset-[8%] transition-[background] duration-700"
            style={{
              background: currentTheme.gradient,
              transform: sceneTransform,
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 82% 18%, rgba(255, 255, 255, 0.24) 0%, transparent 54%)',
              }}
            />
          </div>

          {/* Layer 2 (z-mid): Midground Inline SVG Naga Geometric Weave */}
          <div
            aria-hidden="true"
            className="sky-layer-mid pointer-events-none absolute -inset-[6%]"
            style={{ transform: midTransform }}
          >
            <svg className="h-full w-full opacity-15" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="naga-weave" width="48" height="48" patternUnits="userSpaceOnUse">
                  <path
                    d="M24 2 L46 24 L24 46 L2 24 Z"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M24 10 L38 24 L24 38 L10 24 Z"
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="1"
                  />
                  <circle cx="24" cy="24" r="2.2" fill="#FFFFFF" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#naga-weave)" />
            </svg>
          </div>

          {/* Layer 3 (z-near): Near-Lens Edge-Bled Naga Framing Motifs */}
          <div
            aria-hidden="true"
            className="sky-layer-near pointer-events-none absolute -inset-[6%] z-10"
            style={{ transform: nearTransform }}
          >
            <svg
              className="absolute -top-6 -right-6 h-56 w-56 sm:h-72 sm:w-72 opacity-20"
              viewBox="0 0 240 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M120 12 L228 120 L120 228 L12 120 Z" stroke="#FFFFFF" strokeWidth="2.5" />
              <path d="M120 42 L198 120 L120 198 L42 120 Z" stroke="#E2E8F0" strokeWidth="2" />
              <path
                d="M120 74 L166 120 L120 166 L74 120 Z"
                fill="rgba(255, 255, 255, 0.14)"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <circle cx="120" cy="120" r="5" fill="#FFFFFF" />
            </svg>

            <svg
              className="absolute -bottom-8 -left-8 h-48 w-48 sm:h-64 sm:w-64 opacity-15"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M100 10 L190 100 L100 190 L10 100 Z" stroke="#FFFFFF" strokeWidth="2" />
              <path d="M100 44 L156 100 L100 156 L44 100 Z" stroke="#E2E8F0" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Foreground Interactive & Typography Content */}
          <div className="relative z-20 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/20 font-bold uppercase tracking-wider">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{
                    backgroundColor: currentTheme.secondaryHex,
                    boxShadow: `0 0 10px ${currentTheme.secondaryHex}`,
                  }}
                />
                <span>{currentSlide.division}</span>
                <span className="text-white/50">·</span>
                <span className="text-white/90">{currentSlide.category}</span>
              </span>
              <div className="flex items-center gap-2">
                {currentSlide.isSponsored && (
                  <span className="px-2.5 py-1 rounded-full bg-pink-500/20 border border-pink-400/45 text-pink-200 text-[11px] font-extrabold uppercase tracking-wider">
                    Sponsored
                  </span>
                )}
                <span className="px-3 py-1 rounded-full bg-black/25 backdrop-blur-xs border border-white/15 font-semibold text-white/90">
                  {currentSlide.publishedAt}
                </span>
              </div>
            </div>

            {currentSlide.mediaUrl && (
              <div className="overflow-hidden rounded-2xl border border-white/20 bg-black/30 max-h-72">
                <img
                  src={currentSlide.mediaUrl}
                  alt={currentSlide.heroHeadline || currentSlide.title}
                  className="w-full max-h-72 object-cover"
                />
              </div>
            )}

            {/* Masked Text Reveal on Active Billboard Headline */}
            <div className="space-y-3 max-w-3xl">
              <div className="overflow-hidden">
                <h2
                  key={`headline-${currentSlide.id}`}
                  id="billboard-hero-heading"
                  className="sky-text-reveal font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.12] text-white drop-shadow-sm"
                >
                  {currentSlide.heroHeadline || currentSlide.title}
                </h2>
              </div>
              <div className="overflow-hidden">
                <p
                  key={`highlight-${currentSlide.id}`}
                  className="sky-text-reveal text-sm sm:text-base text-white/90 leading-relaxed"
                  style={reducedMotion ? undefined : { animationDelay: '70ms' }}
                >
                  {currentSlide.heroHighlight || currentSlide.summary}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <MagneticLink
                  href={currentSlide.ctaUrl}
                  reducedMotion={reducedMotion}
                  className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-[#070B14] text-xs sm:text-sm font-extrabold tracking-wide shadow-lg"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ExternalLink className="w-4 h-4" />
                </MagneticLink>
                <MagneticLink
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `*${currentSlide.heroHeadline || currentSlide.title}*\n${
                      currentSlide.heroHighlight || currentSlide.summary
                    }\n\n${currentSlide.ctaUrl}`
                  )}`}
                  reducedMotion={reducedMotion}
                  className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/30 text-white text-xs sm:text-sm font-bold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </MagneticLink>
              </div>

              {/* Billboard Controls (48px+ touch targets) */}
              <div className="flex items-center gap-1.5" aria-label="Billboard Controls">
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label={isPaused ? 'Play billboard rotation' : 'Pause billboard rotation'}
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/25 text-white cursor-pointer transition"
                >
                  {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous campaign slide"
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/25 text-white cursor-pointer transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next campaign slide"
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/25 text-white cursor-pointer transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Slide Indicator Dots */}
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
                      className={`h-2.5 rounded-full transition-all duration-300 ${
                        isCurrent ? 'w-8 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]' : 'w-2.5 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
