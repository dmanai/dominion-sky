export type SocialPlatform = 'youtube' | 'instagram' | 'facebook' | 'whatsapp';

export interface SocialShoutoutItem {
  id: string;
  platform: SocialPlatform;
  title: string;
  subtitle: string;
  url: string;
  badge?: string;
  active: boolean;
}

const VALID_PLATFORMS: ReadonlySet<SocialPlatform> = new Set([
  'youtube',
  'instagram',
  'facebook',
  'whatsapp',
]);

/**
 * Sanitizes static social shoutout entries:
 * - Only renders items where active === true
 * - Enforces valid platform and https:// external URLs
 */
export function sanitizeSocialShoutouts(rawItems: Record<string, unknown>[]): SocialShoutoutItem[] {
  return rawItems
    .filter((item) => {
      if (!item || item.active !== true) return false;
      const platform = String(item.platform || '').toLowerCase() as SocialPlatform;
      const url = String(item.url || '').trim();
      return (
        Boolean(item.id && item.title) &&
        VALID_PLATFORMS.has(platform) &&
        url.startsWith('https://')
      );
    })
    .map((item) => ({
      id: String(item.id).trim(),
      platform: String(item.platform).toLowerCase() as SocialPlatform,
      title: String(item.title).trim(),
      subtitle: String(item.subtitle || '').trim(),
      url: String(item.url).trim(),
      badge: item.badge ? String(item.badge).trim() : undefined,
      active: true,
    }));
}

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
