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

    if (slot === 'social_reel') {
      socialReels.push({
        id: String(raw.id),
        platform: inferSocialPlatform(destUrl),
        title: String(raw.title).trim(),
        subtitle: String(raw.subtitle || '').trim(),
        url: destUrl,
        badge: isSponsored ? 'Sponsored' : String(raw.venture_tag || 'DOMINION').trim(),
        mediaUrl,
        isSponsored,
        active: true,
      });
      continue;
    }

    const mapped: SkyBroadcastItem = {
      id: String(raw.id),
      title: String(raw.title).trim(),
      summary: String(raw.subtitle || '').trim(),
      heroHeadline: String(raw.title).trim(),
      heroHighlight: String(raw.subtitle || '').trim(),
      division: String(raw.venture_tag || 'DOMINION').trim(),
      category: (['Broadcast', 'Campaign', 'Ecosystem'].includes(String(raw.category))
        ? String(raw.category)
        : 'Campaign') as SkyBroadcastItem['category'],
      publishedAt: publishedLabel,
      ctaLabel: String(raw.cta_label || 'Learn More').trim(),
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
