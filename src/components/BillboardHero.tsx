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

  if (!currentSlide) return null;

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

  const tiltRx = reducedMotion ? 0 : Number((-pointer.ny * 5).toFixed(2));
  const tiltRy = reducedMotion ? 0 : Number((pointer.nx * 6).toFixed(2));

  const sceneTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(pointer.nx * 8).toFixed(1)}px, ${(scrollProgress * 10 + pointer.ny * 5).toFixed(1)}px, 0)`;

  const midTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(pointer.nx * -10).toFixed(1)}px, ${(scrollProgress * 22 + pointer.ny * -7).toFixed(1)}px, 0)`;

  const nearTransform = reducedMotion
    ? 'translate3d(0, 0, 0)'
    : `translate3d(${(pointer.nx * -20).toFixed(1)}px, ${(scrollProgress * 36 + pointer.ny * -14).toFixed(1)}px, 0)`;

  return (
    <section aria-labelledby="billboard-hero-heading" className="space-y-4">
      <div
        ref={stageRef}
        className="sky-billboard-stage"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
      >
        <div
          className="sky-billboard-panel relative overflow-hidden rounded-3xl border border-white/25 p-6 sm:p-10 text-white"
          style={{
            transform: `rotateX(${tiltRx}deg) rotateY(${tiltRy}deg)`,
          }}
        >
          {/* Layer 1 (z-scene): Far Venture Gradient + Warm Ambient Glow */}
          <div
            aria-hidden="true"
            className="sky-layer-scene pointer-events-none absolute -inset-[8%]"
            style={{
              background: currentTheme.gradient,
              transform: sceneTransform,
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 82% 22%, rgba(250, 247, 242, 0.22) 0%, transparent 56%)',
              }}
            />
          </div>

          {/* Layer 2 (z-mid): Midground Inline SVG Naga Geometric Weave (< 2 KB) */}
          <div
            aria-hidden="true"
            className="sky-layer-mid pointer-events-none absolute -inset-[6%]"
            style={{ transform: midTransform }}
          >
            <svg
              className="h-full w-full opacity-15"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="naga-weave"
                  width="48"
                  height="48"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M24 2 L46 24 L24 46 L2 24 Z"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M24 10 L38 24 L24 38 L10 24 Z"
                    fill="none"
                    stroke="#FAF7F2"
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
              <path
                d="M120 12 L228 120 L120 228 L12 120 Z"
                stroke="#FAF7F2"
                strokeWidth="2.5"
              />
              <path
                d="M120 42 L198 120 L120 198 L42 120 Z"
                stroke="#E7C98F"
                strokeWidth="2"
              />
              <path
                d="M120 74 L166 120 L120 166 L74 120 Z"
                fill="rgba(250, 247, 242, 0.14)"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <circle cx="120" cy="120" r="5" fill="#FAF7F2" />
            </svg>

            <svg
              className="absolute -bottom-8 -left-8 h-48 w-48 sm:h-64 sm:w-64 opacity-15"
              viewBox="0 0 200 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M100 10 L190 100 L100 190 L10 100 Z"
                stroke="#FAF7F2"
                strokeWidth="2"
              />
              <path
                d="M100 44 L156 100 L100 156 L44 100 Z"
                stroke="#E7C98F"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Foreground Interactive & Typography Content */}
          <div className="relative z-20 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 font-bold uppercase tracking-wider">
                <span>{currentSlide.division}</span>
                <span>·</span>
                <span>{currentSlide.category}</span>
              </span>
              <span className="font-semibold text-white/90">{currentSlide.publishedAt}</span>
            </div>

            <div className="space-y-3 max-w-3xl">
              <h2
                id="billboard-hero-heading"
                className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-xs"
              >
                {currentSlide.heroHeadline || currentSlide.title}
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                {currentSlide.heroHighlight || currentSlide.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={currentSlide.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-white text-[#3D2314] text-xs sm:text-sm font-extrabold tracking-wide shadow-md transition"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `*${currentSlide.heroHeadline || currentSlide.title}*\n${
                      currentSlide.heroHighlight || currentSlide.summary
                    }\n\n${currentSlide.ctaUrl}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/35 text-white text-xs sm:text-sm font-bold transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>
              </div>

              {/* Billboard Controls (48px+ touch targets) */}
              <div className="flex items-center gap-1.5" aria-label="Billboard Controls">
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label={isPaused ? 'Play billboard rotation' : 'Pause billboard rotation'}
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white cursor-pointer transition"
                >
                  {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous campaign slide"
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white cursor-pointer transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next campaign slide"
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white cursor-pointer transition"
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
                      className={`h-2.5 rounded-full transition-all ${
                        isCurrent ? 'w-8 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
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
