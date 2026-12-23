import React from 'react';
import type { SkyAccentTheme } from './skyPublicGate';

export interface SkyThemeConfig {
  id: SkyAccentTheme;
  label: string;
  swatchHex: string;
  heroBg: string;
  heroInk: string;
  heroMutedInk: string;
  heroBorder: string;
  pillBg: string;
  pillInk: string;
  pillBorder: string;
  ctaBg: string;
  ctaHoverBg: string;
  ctaInk: string;
  sheenGradient: string;
  shadow: string;
  patternStroke: string;
}

/**
 * 5 WCAG-AA-verified editorial accent themes mirroring HQ's SkyShowcaseComponents.tsx 1:1.
 * Keys preserve backward compatibility with existing sky_campaigns rows:
 * - cyan     -> Deep Teal
 * - emerald  -> Forest Emerald
 * - crimson  -> Terracotta Gold
 * - violet   -> Royal Indigo
 * - magenta  -> Warm Parchment
 */
export const SKY_THEME_STYLES: Record<SkyAccentTheme, SkyThemeConfig> = {
  cyan: {
    id: 'cyan',
    label: 'Deep Teal',
    swatchHex: '#0F766E',
    heroBg: 'linear-gradient(145deg, #F0FDFA 0%, #FFFFFF 52%, #E6F7F4 100%)',
    heroInk: '#1C1917',
    heroMutedInk: '#3F3A36',
    heroBorder: '#99D5CF',
    pillBg: '#CCFBF1',
    pillInk: '#115E59',
    pillBorder: '#5EEAD4',
    ctaBg: '#0F766E',
    ctaHoverBg: '#115E59',
    ctaInk: '#FFFFFF',
    sheenGradient:
      'linear-gradient(135deg, rgba(15,118,110,0.08) 0%, transparent 55%, rgba(255,255,255,0.65) 100%)',
    shadow:
      '0 22px 44px -20px rgba(15, 118, 110, 0.24), 0 8px 18px -10px rgba(28, 25, 23, 0.08)',
    patternStroke: 'rgba(15, 118, 110, 0.08)',
  },
  emerald: {
    id: 'emerald',
    label: 'Forest Emerald',
    swatchHex: '#15803D',
    heroBg: 'linear-gradient(145deg, #F2F9F4 0%, #FFFFFF 52%, #E9F4EC 100%)',
    heroInk: '#1C1917',
    heroMutedInk: '#3F3A36',
    heroBorder: '#B7D9C0',
    pillBg: '#DCFCE7',
    pillInk: '#14532D',
    pillBorder: '#86EFAC',
    ctaBg: '#15803D',
    ctaHoverBg: '#166534',
    ctaInk: '#FFFFFF',
    sheenGradient:
      'linear-gradient(135deg, rgba(21,128,61,0.08) 0%, transparent 55%, rgba(255,255,255,0.65) 100%)',
    shadow:
      '0 22px 44px -20px rgba(21, 128, 61, 0.22), 0 8px 18px -10px rgba(28, 25, 23, 0.08)',
    patternStroke: 'rgba(21, 128, 61, 0.08)',
  },
  crimson: {
    id: 'crimson',
    label: 'Terracotta Gold',
    swatchHex: '#B45309',
    heroBg: 'linear-gradient(145deg, #FFFBF3 0%, #FFFFFF 52%, #F9EFE0 100%)',
    heroInk: '#1C1917',
    heroMutedInk: '#443830',
    heroBorder: '#E5CFA8',
    pillBg: '#FEF3C7',
    pillInk: '#78350F',
    pillBorder: '#FCD34D',
    ctaBg: '#B45309',
    ctaHoverBg: '#92400E',
    ctaInk: '#FFFFFF',
    sheenGradient:
      'linear-gradient(135deg, rgba(180,83,9,0.09) 0%, transparent 55%, rgba(255,255,255,0.65) 100%)',
    shadow:
      '0 22px 44px -20px rgba(180, 83, 9, 0.22), 0 8px 18px -10px rgba(28, 25, 23, 0.08)',
    patternStroke: 'rgba(180, 83, 9, 0.08)',
  },
  violet: {
    id: 'violet',
    label: 'Royal Indigo',
    swatchHex: '#4338CA',
    heroBg: 'linear-gradient(145deg, #F5F6FF 0%, #FFFFFF 52%, #ECEEFF 100%)',
    heroInk: '#1C1917',
    heroMutedInk: '#3F3A46',
    heroBorder: '#C7CEFA',
    pillBg: '#E0E7FF',
    pillInk: '#312E81',
    pillBorder: '#A5B4FC',
    ctaBg: '#4338CA',
    ctaHoverBg: '#3730A3',
    ctaInk: '#FFFFFF',
    sheenGradient:
      'linear-gradient(135deg, rgba(67,56,202,0.08) 0%, transparent 55%, rgba(255,255,255,0.65) 100%)',
    shadow:
      '0 22px 44px -20px rgba(67, 56, 202, 0.22), 0 8px 18px -10px rgba(28, 25, 23, 0.08)',
    patternStroke: 'rgba(67, 56, 202, 0.08)',
  },
  magenta: {
    id: 'magenta',
    label: 'Warm Parchment',
    swatchHex: '#5C4033',
    heroBg: 'linear-gradient(145deg, #FAF7F2 0%, #FFFDF9 52%, #F3ECE1 100%)',
    heroInk: '#1C1917',
    heroMutedInk: '#4A3B31',
    heroBorder: '#D8CBB8',
    pillBg: '#F3ECE1',
    pillInk: '#3D2314',
    pillBorder: '#D8CBB8',
    ctaBg: '#3D2314',
    ctaHoverBg: '#2C221E',
    ctaInk: '#FAF7F2',
    sheenGradient:
      'linear-gradient(135deg, rgba(184,150,90,0.12) 0%, transparent 55%, rgba(255,255,255,0.65) 100%)',
    shadow:
      '0 22px 44px -20px rgba(61, 35, 20, 0.18), 0 8px 18px -10px rgba(28, 25, 23, 0.08)',
    patternStroke: 'rgba(107, 79, 59, 0.09)',
  },
};

const DIVISION_THEME_KEY: Record<string, SkyAccentTheme> = {
  'Tribal Harvest Catering': 'crimson',
  'Tribal Harvest': 'crimson',
  'Feavi Creations': 'magenta',
  'Dominion Events': 'crimson',
  'First Pick Cooperative': 'emerald',
  'First Pick': 'emerald',
  'Hornbill AI 3D Map': 'violet',
  'MyShop': 'cyan',
  'Digital Greetings & Wishes': 'crimson',
  'Hornbill AI Studio': 'magenta',
};

export function resolveSkyTheme(division: string, accentTheme?: SkyAccentTheme): SkyThemeConfig {
  if (accentTheme && SKY_THEME_STYLES[accentTheme]) {
    return SKY_THEME_STYLES[accentTheme];
  }
  const key = DIVISION_THEME_KEY[division] || 'emerald';
  return SKY_THEME_STYLES[key];
}

export function DiamondSheenOverlay({
  stroke,
  patternId = 'sky-diamond-grid',
}: {
  stroke: string;
  patternId?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    >
      <svg
        className="w-full h-full opacity-90"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern id={patternId} width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M18 2 L34 18 L18 34 L2 18 Z" fill="none" stroke={stroke} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
