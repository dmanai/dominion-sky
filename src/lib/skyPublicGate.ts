export type SocialPlatform = 'youtube' | 'instagram' | 'facebook' | 'whatsapp';
export type SkyAccentTheme = 'cyan' | 'magenta' | 'emerald' | 'crimson' | 'violet';

export interface SocialShoutoutItem {
  id: string;
  platform: SocialPlatform;
  title: string;
  subtitle: string;
  url: string;
  badge?: string;
  mediaUrl?: string;
  isSponsored?: boolean;
  accentTheme?: SkyAccentTheme;
  active: boolean;
}

const VALID_PLATFORMS: ReadonlySet<SocialPlatform> = new Set([
  'youtube',
  'instagram',
  'facebook',
  'whatsapp',
]);

/**
 * Normalizes known typos from upstream live feed strictly at display time
 * (never mutating database rows).
 */
export function normalizeDisplayText(input: string): string {
  return input
    .replace(/\bCOMMING\s+SOON\b/gi, (match) => {
      if (match === match.toUpperCase()) return 'COMING SOON';
      if (match === match.toLowerCase()) return 'coming soon';
      return 'Coming Soon';
    })
    .trim();
}

const BLOCKED_PUBLIC_PATTERNS: ReadonlyArray<RegExp> = [
  /thrift\s*(&|and)\s*credit/i,
  /\bt\s*&\s*c\b.*\blending\b/i,
  /\btc\.hornbillaistudio\.in\b/i,
  /\bcooperative\s+portal\b/i,
  /\bmicro[-\s]?lending\b/i,
];

/**
 * Blocks Thrift & Credit / T&C lending entries from appearing on public SKY,
 * whether coming from static JSON or an older live HQ feed row.
 */
export function isBlockedPublicEntry(...fields: Array<unknown>): boolean {
  const combined = fields
    .map((f) => (f === undefined || f === null ? '' : String(f)))
    .join(' ');
  return BLOCKED_PUBLIC_PATTERNS.some((rx) => rx.test(combined));
}

/**
 * Sanitizes static social shoutout entries:
 * - Only renders items where active === true
 * - Blocks excluded Thrift & Credit / lending entries
 * - Enforces valid platform and https:// external URLs
 */
export function sanitizeSocialShoutouts(rawItems: Record<string, unknown>[]): SocialShoutoutItem[] {
  return rawItems
    .filter((item) => {
      if (!item || item.active !== true) return false;
      const platform = String(item.platform || '').toLowerCase() as SocialPlatform;
      const url = String(item.url || '').trim();
      if (
        isBlockedPublicEntry(
          item.id,
          item.title,
          item.subtitle,
          item.badge,
          url
        )
      ) {
        return false;
      }
      return (
        Boolean(item.id && item.title) &&
        VALID_PLATFORMS.has(platform) &&
        url.startsWith('https://')
      );
    })
    .map((item) => ({
      id: String(item.id).trim(),
      platform: String(item.platform).toLowerCase() as SocialPlatform,
      title: normalizeDisplayText(String(item.title)),
      subtitle: normalizeDisplayText(String(item.subtitle || '')),
      url: String(item.url).trim(),
      badge: item.badge ? normalizeDisplayText(String(item.badge)) : undefined,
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
  mediaUrl?: string;
  isSponsored?: boolean;
  accentTheme?: SkyAccentTheme;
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
 * Strips every field not explicitly on the public allowlist, blocks excluded
 * Thrift & Credit / lending entries, and enforces founderApproved === true +
 * non-empty decisionId before rendering on Sky.
 */
export function sanitizeBroadcasts(rawItems: Record<string, unknown>[]): SkyBroadcastItem[] {
  return rawItems
    .filter((item) => {
      if (
        !item ||
        !item.id ||
        !item.title ||
        item.founderApproved !== true ||
        typeof item.decisionId !== 'string' ||
        item.decisionId.trim().length === 0
      ) {
        return false;
      }
      if (
        isBlockedPublicEntry(
          item.id,
          item.title,
          item.summary,
          item.heroHeadline,
          item.heroHighlight,
          item.division,
          item.ctaUrl
        )
      ) {
        return false;
      }
      return true;
    })
    .map((item) => {
      const clean: Record<string, unknown> = {};
      for (const key of ALLOWED_KEYS) {
        if (item[key] !== undefined && item[key] !== null) {
          clean[key] = typeof item[key] === 'boolean' ? item[key] : String(item[key]).trim();
        }
      }
      return {
        id: String(clean.id || ''),
        title: normalizeDisplayText(String(clean.title || '')),
        summary: normalizeDisplayText(String(clean.summary || '')),
        heroHeadline: clean.heroHeadline ? normalizeDisplayText(String(clean.heroHeadline)) : undefined,
        heroHighlight: clean.heroHighlight
          ? normalizeDisplayText(String(clean.heroHighlight))
          : undefined,
        division: normalizeDisplayText(String(clean.division || 'SKY')),
        category: (clean.category as SkyBroadcastItem['category']) || 'Broadcast',
        publishedAt: normalizeDisplayText(String(clean.publishedAt || '')),
        ctaLabel: normalizeDisplayText(String(clean.ctaLabel || 'Learn More')),
        ctaUrl: String(clean.ctaUrl || 'https://hornbillaistudio.in'),
        founderApproved: true,
        decisionId: String(clean.decisionId || ''),
      };
    });
}

export interface SkyLiveFeedNormalized {
  heroBanners: SkyBroadcastItem[];
  campaignCards: SkyBroadcastItem[];
  socialReels: SocialShoutoutItem[];
}

function inferSocialPlatform(url: string): SocialPlatform {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('instagram.com')) return 'instagram';
  if (lower.includes('facebook.com') || lower.includes('fb.com')) return 'facebook';
  return 'whatsapp';
}

function isSafeMediaUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('data:image/');
}

export function normalizeLiveFeedItems(rawItems: Record<string, unknown>[]): SkyLiveFeedNormalized {
  const heroBanners: SkyBroadcastItem[] = [];
  const campaignCards: SkyBroadcastItem[] = [];
  const socialReels: SocialShoutoutItem[] = [];

  for (const raw of rawItems) {
    if (!raw || raw.founder_approved !== true || !raw.id || !raw.title) continue;
    const destUrl = String(raw.destination_url || '').trim();
    if (!destUrl.startsWith('https://')) continue;

    if (
      isBlockedPublicEntry(
        raw.id,
        raw.title,
        raw.subtitle,
        raw.venture_tag,
        raw.category,
        raw.cta_label,
        destUrl
      )
    ) {
      continue;
    }

    const slot = String(raw.slot || 'campaign_card');
    const adType = String(raw.ad_type || 'dominion_venture');
    const isSponsored = adType === 'paid_ad';
    const mediaUrl = isSafeMediaUrl(raw.media_url) ? raw.media_url.trim() : undefined;
    const accentTheme = (
      ['cyan', 'magenta', 'emerald', 'crimson', 'violet'].includes(String(raw.accent_theme))
        ? String(raw.accent_theme)
        : 'cyan'
    ) as SkyAccentTheme;

    const publishedLabel = raw.published_at
      ? new Date(String(raw.published_at)).toLocaleDateString('en-IN', {
          month: 'short',
          year: 'numeric',
        })
      : 'Live';

    const cleanTitle = normalizeDisplayText(String(raw.title));
    const cleanSubtitle = normalizeDisplayText(String(raw.subtitle || ''));
    const cleanDivision = normalizeDisplayText(String(raw.venture_tag || 'DOMINION'));
    const cleanCtaLabel = normalizeDisplayText(String(raw.cta_label || 'Learn More'));

    if (slot === 'social_reel') {
      socialReels.push({
        id: String(raw.id),
        platform: inferSocialPlatform(destUrl),
        title: cleanTitle,
        subtitle: cleanSubtitle,
        url: destUrl,
        badge: isSponsored ? 'Sponsored' : cleanDivision,
        mediaUrl,
        isSponsored,
        accentTheme,
        active: true,
      });
      continue;
    }

    const mapped: SkyBroadcastItem = {
      id: String(raw.id),
      title: cleanTitle,
      summary: cleanSubtitle,
      heroHeadline: cleanTitle,
      heroHighlight: cleanSubtitle,
      division: cleanDivision,
      category: (['Broadcast', 'Campaign', 'Ecosystem'].includes(String(raw.category))
        ? String(raw.category)
        : 'Campaign') as SkyBroadcastItem['category'],
      publishedAt: publishedLabel,
      ctaLabel: cleanCtaLabel,
      ctaUrl: destUrl,
      mediaUrl,
      isSponsored,
      accentTheme,
      founderApproved: true,
      decisionId: String(raw.decision_id || 'LAB-DEC-0002'),
    };

    if (slot === 'hero_banner') {
      heroBanners.push(mapped);
    } else {
      campaignCards.push(mapped);
    }
  }

  return { heroBanners, campaignCards, socialReels };
}
