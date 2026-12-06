export interface SkyPublicShowcaseItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: 'Tourism & Heritage' | 'Food & Cooperative' | 'Digital Platforms' | 'Community';
  publicLocation: string;
  publicUrl?: string;
}

const ALLOWED_KEYS: ReadonlyArray<keyof SkyPublicShowcaseItem> = [
  'id',
  'title',
  'description',
  'imageUrl',
  'category',
  'publicLocation',
  'publicUrl',
];

/**
 * Topic #2 Sky Safety Gate:
 * Strips every field not explicitly on the public allowlist so private LAB or Eden
 * records (phones, PINs, internal notes, financial ledgers) can never reach Sky.
 */
export function sanitizeForSky(rawItems: Record<string, unknown>[]): SkyPublicShowcaseItem[] {
  return rawItems
    .filter((item) => Boolean(item && item.id && item.title))
    .map((item) => {
      const clean: Partial<SkyPublicShowcaseItem> = {};
      for (const key of ALLOWED_KEYS) {
        if (item[key] !== undefined && item[key] !== null) {
          (clean as Record<string, unknown>)[key] = String(item[key]).trim();
        }
      }
      return {
        id: clean.id || '',
        title: clean.title || '',
        description: clean.description || '',
        imageUrl: clean.imageUrl || '',
        category: (clean.category as SkyPublicShowcaseItem['category']) || 'Digital Platforms',
        publicLocation: clean.publicLocation || 'Nagaland',
        ...(clean.publicUrl ? { publicUrl: clean.publicUrl } : {}),
      };
    });
}
