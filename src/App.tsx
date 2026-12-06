import React, { useMemo, useState } from 'react';
import { Compass, ExternalLink, ImagePlus, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { SKY_SHOWCASE_ITEMS } from './data/skyShowcase';
import type { SkyPublicShowcaseItem } from './lib/skyPublicGate';
import { compressPublicImageUnder300KB } from './lib/compressPublicImage';

const CATEGORIES: Array<'All' | SkyPublicShowcaseItem['category']> = [
  'All',
  'Tourism & Heritage',
  'Food & Cooperative',
  'Digital Platforms',
  'Community',
];

export function App() {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkyPublicShowcaseItem['category']>('All');
  const [compressionStatus, setCompressionStatus] = useState<string | null>(null);
  const [compressedPreviewUrl, setCompressedPreviewUrl] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All') return SKY_SHOWCASE_ITEMS;
    return SKY_SHOWCASE_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const handleFileCheck = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressionStatus('Compressing image under 300 KB...');
    try {
      const result = await compressPublicImageUnder300KB(file);
      if (compressedPreviewUrl) URL.revokeObjectURL(compressedPreviewUrl);
      const nextUrl = URL.createObjectURL(result.blob);
      setCompressedPreviewUrl(nextUrl);
      setCompressionStatus(
        `Ready for Sky: ${result.sizeKB} KB WebP (${result.width}x${result.height}px) — strictly under the 300 KB limit.`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Image compression failed.';
      setCompressionStatus(msg);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#3D2314]">
      <header className="bg-[#FFFDF9] border-b border-[#E5D9C5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3ECE1] border border-[#E5D9C5] text-xs font-bold text-[#8A6D3B]">
              <Compass className="w-3.5 h-3.5 text-[#2E5A3E]" />
              <span>HORNBILL AI STUDIO · SKY SHOWCASE</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#3D2314]">
              Nagaland Heritage, Travel &amp; Digital Platforms
            </h1>
            <p className="text-sm text-[#6B4F3B] max-w-2xl">
              Public showcase layer for hornbillaistudio.in — presenting allowlisted public initiatives built for Nagaland.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FAF7F2] border border-[#E5D9C5] text-xs font-semibold text-[#2E5A3E]">
            <ShieldCheck className="w-4 h-4" />
            <span>Allowlist Gate Active · Max 300 KB Media</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section aria-label="Category Filter" className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2E5A3E] text-white border-[#2E5A3E]'
                    : 'bg-[#FFFDF9] text-[#3D2314] border-[#E5D9C5] hover:bg-[#F3ECE1]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </section>

        <section aria-label="Public Showcase Directory" className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="bg-[#FFFDF9] border border-[#E5D9C5] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3ECE1] border border-[#E5D9C5] font-bold text-[#8A6D3B]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{item.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#6B4F3B]">
                    <MapPin className="w-3.5 h-3.5 text-[#2E5A3E]" />
                    <span>{item.publicLocation}</span>
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#3D2314]">{item.title}</h2>
                <p className="text-sm leading-relaxed text-[#6B4F3B]">{item.description}</p>
              </div>

              {item.publicUrl && (
                <div className="pt-2 border-t border-[#F3ECE1]">
                  <a
                    href={item.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FAF7F2] hover:bg-[#F3ECE1] border border-[#E5D9C5] text-xs font-bold text-[#2E5A3E] transition-colors"
                  >
                    <span>Open Platform</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </section>

        <section
          aria-label="Sky Media Compressor under 300 KB"
          className="bg-[#FFFDF9] border border-[#E5D9C5] rounded-2xl p-5 sm:p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8A6D3B]">
                <ImagePlus className="w-4 h-4 text-[#2E5A3E]" />
                <span>Sky Public Image Check (&lt; 300 KB)</span>
              </div>
              <p className="text-xs sm:text-sm text-[#6B4F3B]">
                Test any photo before adding it to Sky to verify automatic WebP compression below 300 KB.
              </p>
            </div>
            <label className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2E5A3E] hover:bg-[#234730] text-white text-xs font-bold cursor-pointer">
              <span>Choose Image</span>
              <input type="file" accept="image/*" onChange={handleFileCheck} className="sr-only" />
            </label>
          </div>

          {compressionStatus && (
            <div className="rounded-xl bg-[#FAF7F2] border border-[#E5D9C5] px-4 py-2.5 text-xs font-semibold text-[#3D2314]">
              {compressionStatus}
            </div>
          )}

          {compressedPreviewUrl && (
            <img
              src={compressedPreviewUrl}
              alt="Compressed WebP preview under 300 KB"
              className="w-40 h-28 object-cover rounded-xl border border-[#E5D9C5]"
            />
          )}
        </section>
      </main>

      <footer className="border-t border-[#E5D9C5] bg-[#FFFDF9]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B4F3B]">
          <span>Hornbill AI Studio · hornbillaistudio.in</span>
          <span>Public Showcase Layer (Sky)</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
