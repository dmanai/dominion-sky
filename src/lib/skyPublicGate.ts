export interface SkyBroadcastItem {
  id: string;
  title: string;
  summary: string;
  heroHeadline?: string;
  heroHighlight?: string;
  division: string;
  category: 'Broadcast' | 'Campaign' | 'Ecosystem';
  publishedAt: string;
  ctaLabel: string;
  ctaUrl: string;
  founderApproved: boolean;
  decisionId: string;
}

const ALLOWED_KEYS: ReadonlyArray<keyof SkyBroadcastItem> = [
  'id',
  'title',
  'summary',
  'heroHeadline',
  'heroHighlight',
  'division',
  'category',
  'publishedAt',
  'ctaLabel',
  'ctaUrl',
  'founderApproved',
  'decisionId',
];

/**
 * LAB-DEC-0002 Sky Safety Gate:
 * Strips every field not explicitly on the public allowlist and enforces
 * founderApproved === true + non-empty decisionId before rendering on Sky.
 */
export function sanitizeBroadcasts(rawItems: Record<string, unknown>[]): SkyBroadcastItem[] {
  return rawItems
    .filter(
      (item) =>
        Boolean(item && item.id && item.title) &&
        item.founderApproved === true &&
        typeof item.decisionId === 'string' &&
        item.decisionId.trim().length > 0
    )
    .map((item) => {
      const clean: Record<string, unknown> = {};
      for (const key of ALLOWED_KEYS) {
        if (item[key] !== undefined && item[key] !== null) {
          clean[key] = typeof item[key] === 'boolean' ? item[key] : String(item[key]).trim();
        }
      }
      return {
        id: String(clean.id || ''),
        title: String(clean.title || ''),
        summary: String(clean.summary || ''),
        heroHeadline: clean.heroHeadline ? String(clean.heroHeadline) : undefined,
        heroHighlight: clean.heroHighlight ? String(clean.heroHighlight) : undefined,
        division: String(clean.division || 'SKY'),
        category: (clean.category as SkyBroadcastItem['category']) || 'Broadcast',
        publishedAt: String(clean.publishedAt || ''),
        ctaLabel: String(clean.ctaLabel || 'Learn More'),
        ctaUrl: String(clean.ctaUrl || 'https://hornbillaistudio.in'),
        founderApproved: true,
        decisionId: String(clean.decisionId || ''),
      };
    });
}
