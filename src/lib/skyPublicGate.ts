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

export type LaunchHubStatus = 'live' | 'coming_soon' | 'paused';

export interface PublicLaunchHubCard {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  url: string;
  ctaLabel: string;
  themeKey: SkyAccentTheme;
  effectiveStatus: LaunchHubStatus;
  launchAt: string | null;
  autoLaunch: boolean;
  customNote: string | null;
  sortOrder: number;
}

const VALID_THEME_KEYS: ReadonlySet<SkyAccentTheme> = new Set([
  'cyan',
  'emerald',
  'crimson',
  'violet',
  'magenta',
]);

const FORBIDDEN_HUB_PATH_RX = /^\/(admin|hq|internal)\b/i;

function isSafePublicHubUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    // Never allow internal HQ subdomain or admin paths on public SKY
    if (host.startsWith('hq.') || host === 'hq') return false;
    if (FORBIDDEN_HUB_PATH_RX.test(parsed.pathname)) return false;
    if (isBlockedPublicEntry(trimmed)) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Formats an ISO timestamp explicitly in Asia/Kolkata (IST) for Coming Soon cards,
 * e.g. "28 Dec 2026, 6:00 PM IST".
 */
export function formatIstLaunchDate(isoString: string | null | undefined): string | null {
  if (!isoString) return null;
  const date = new Date(String(isoString).trim());
  if (Number.isNaN(date.getTime())) return null;

  try {
    const datePart = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);

    const timePart = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
      .format(date)
      .replace(/\bam\b/i, 'AM')
      .replace(/\bpm\b/i, 'PM');

    return `${datePart}, ${timePart} IST`;
  } catch {
    return null;
  }
}

/**
 * Normalizes and filters HQ-controlled `launch_hub` cards from VITE_SKY_FEED_URL:
 * - Enforces HTTPS, non-HQ host, non-admin path, and Thrift & Credit blocklist
 * - Mirrors HQ visibility rules (hides `hidden` and `paused` with `show_when_paused === false`)
 * - Honors `effective_status` or auto-promotes due `coming_soon` cards with `auto_launch === true`
 * - Normalizes display typos ("COMMING SOON" -> "COMING SOON")
 * - Sorts by `sort_order` ascending
 */
export function normalizeLaunchHubCards(rawItems: unknown): PublicLaunchHubCard[] {
  if (!Array.isArray(rawItems)) return [];

  const nowMs = Date.now();
  const cards: PublicLaunchHubCard[] = [];

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;

    const id = String(raw.id || '').trim();
    const rawTitle = String(raw.title || '').trim();
    const url = String(raw.url || '').trim();
    if (!id || !rawTitle || !isSafePublicHubUrl(url)) continue;

    if (
      isBlockedPublicEntry(
        id,
        raw.slug,
        rawTitle,
        raw.category,
        raw.description,
        raw.cta_label,
        raw.custom_note,
        url
      )
    ) {
      continue;
    }

    const hubStatus = String(raw.hub_status || 'live').trim().toLowerCase();
    if (hubStatus === 'hidden') continue;

    const showWhenPaused = raw.show_when_paused === true;
    if (hubStatus === 'paused' && !showWhenPaused) continue;

    const autoLaunch = raw.auto_launch === true;
    const rawLaunchAt =
      typeof raw.launch_at === 'string' && raw.launch_at.trim().length > 0
        ? raw.launch_at.trim()
        : null;
    const launchAtMs = rawLaunchAt ? Date.parse(rawLaunchAt) : Number.NaN;

    const rawEffective = String(raw.effective_status || '').trim().toLowerCase();
    if (rawEffective === 'hidden') continue;

    let effectiveStatus: LaunchHubStatus | null = null;
    if (rawEffective === 'live' || rawEffective === 'coming_soon' || rawEffective === 'paused') {
      effectiveStatus = rawEffective;
    } else if (hubStatus === 'coming_soon') {
      effectiveStatus =
        autoLaunch && !Number.isNaN(launchAtMs) && launchAtMs <= nowMs ? 'live' : 'coming_soon';
    } else if (hubStatus === 'paused') {
      effectiveStatus = 'paused';
    } else if (hubStatus === 'live') {
      effectiveStatus = 'live';
    }

    if (!effectiveStatus) continue;
    if (effectiveStatus === 'paused' && !showWhenPaused) continue;

    const rawTheme = String(raw.theme_key || '').trim().toLowerCase() as SkyAccentTheme;
    const themeKey: SkyAccentTheme = VALID_THEME_KEYS.has(rawTheme) ? rawTheme : 'emerald';

    const sortNum = Number(raw.sort_order);
    const sortOrder = Number.isFinite(sortNum) ? sortNum : 999;

    const rawNote =
      typeof raw.custom_note === 'string' && raw.custom_note.trim().length > 0
        ? normalizeDisplayText(raw.custom_note)
        : null;

    cards.push({
      id,
      slug: String(raw.slug || id).trim(),
      title: normalizeDisplayText(rawTitle),
      category: normalizeDisplayText(String(raw.category || 'Venture')),
      description: normalizeDisplayText(String(raw.description || '')),
      url,
      ctaLabel: normalizeDisplayText(String(raw.cta_label || 'Open Venture')),
      themeKey,
      effectiveStatus,
      launchAt: rawLaunchAt,
      autoLaunch,
      customNote: rawNote,
      sortOrder,
    });
  }

  return cards.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
}

export const HERO_DEFAULT_INTERVAL_MS = 5000;
export const HERO_MAX_SLOTS = 10;

export interface PublicHeroBannerSlide {
  id: string;
  sourceType: string;
  title: string;
  category: string;
  subtitle: string;
  url: string;
  ctaLabel: string;
  themeKey: SkyAccentTheme;
  mediaUrl: string | null;
  effectiveStatus: LaunchHubStatus;
  launchAt: string | null;
  autoLaunch: boolean;
  customNote: string | null;
  heroOrder: number;
  isSponsored: boolean;
  publishedLabel: string;
}

export function clampHeroIntervalMs(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return HERO_DEFAULT_INTERVAL_MS;
  return Math.max(3000, Math.min(15000, Math.round(n)));
}

/**
 * Normalizes and filters HQ-controlled unified `hero_banners` slides from VITE_SKY_FEED_URL:
 * - Enforces HTTPS, non-HQ host, non-admin path, and Thrift & Credit blocklist
 * - Normalizes "COMMING SOON" -> "COMING SOON"
 * - Omits `hidden` and `paused` with `show_when_paused === false`
 * - Sorts ascending by `hero_order`, strictly capped at 10 slots
 */
export function normalizeHeroBanners(rawItems: unknown): PublicHeroBannerSlide[] {
  if (!Array.isArray(rawItems)) return [];

  const nowMs = Date.now();
  const slides: PublicHeroBannerSlide[] = [];

  for (const entry of rawItems) {
    if (!entry || typeof entry !== 'object') continue;
    const raw = entry as Record<string, unknown>;

    const id = String(raw.id || '').trim();
    const rawTitle = String(raw.title || '').trim();
    const url = String(raw.url || raw.cta_url || raw.destination_url || '').trim();
    if (!id || !rawTitle || !isSafePublicHubUrl(url)) continue;

    const rawSubtitle = String(raw.subtitle || raw.description || '').trim();
    const rawCategory = String(raw.category || 'Broadcast').trim();
    const rawCtaLabel = String(raw.cta_label || 'Learn More').trim();
    const rawNote =
      typeof raw.custom_note === 'string' && raw.custom_note.trim().length > 0
        ? raw.custom_note.trim()
        : null;

    if (
      isBlockedPublicEntry(
        id,
        raw.source_type,
        rawTitle,
        rawCategory,
        rawSubtitle,
        rawCtaLabel,
        rawNote,
        url
      )
    ) {
      continue;
    }

    const hubStatus = String(raw.hub_status || raw.status || 'live').trim().toLowerCase();
    if (hubStatus === 'hidden') continue;

    const showWhenPaused = raw.show_when_paused !== false;
    if (hubStatus === 'paused' && raw.show_when_paused === false) continue;

    const autoLaunch = raw.auto_launch === true;
    const rawLaunchAt =
      typeof raw.launch_at === 'string' && raw.launch_at.trim().length > 0
        ? raw.launch_at.trim()
        : null;
    const launchAtMs = rawLaunchAt ? Date.parse(rawLaunchAt) : Number.NaN;

    const rawEffective = String(raw.effective_status || '').trim().toLowerCase();
    if (rawEffective === 'hidden') continue;

    let effectiveStatus: LaunchHubStatus | null = null;
    if (rawEffective === 'live' || rawEffective === 'coming_soon' || rawEffective === 'paused') {
      effectiveStatus = rawEffective;
    } else if (hubStatus === 'coming_soon') {
      effectiveStatus =
        autoLaunch && !Number.isNaN(launchAtMs) && launchAtMs <= nowMs ? 'live' : 'coming_soon';
    } else if (hubStatus === 'paused') {
      effectiveStatus = 'paused';
    } else if (hubStatus === 'live') {
      effectiveStatus = 'live';
    }

    if (!effectiveStatus) continue;
    if (effectiveStatus === 'paused' && !showWhenPaused) continue;

    const rawTheme = String(raw.theme_key || raw.accent_theme || '')
      .trim()
      .toLowerCase() as SkyAccentTheme;
    const themeKey: SkyAccentTheme = VALID_THEME_KEYS.has(rawTheme) ? rawTheme : 'emerald';

    const orderVal = Number(raw.hero_order ?? raw.sort_order);
    const heroOrder = Number.isFinite(orderVal) ? orderVal : 999;

    const mediaUrl = isSafeMediaUrl(raw.media_url) ? raw.media_url.trim() : null;
    const isSponsored =
      raw.is_sponsored === true || String(raw.ad_type || '').toLowerCase() === 'paid_ad';

    slides.push({
      id,
      sourceType: String(raw.source_type || 'campaign').trim(),
      title: normalizeDisplayText(rawTitle),
      category: normalizeDisplayText(rawCategory),
      subtitle: normalizeDisplayText(rawSubtitle),
      url,
      ctaLabel: normalizeDisplayText(rawCtaLabel),
      themeKey,
      mediaUrl,
      effectiveStatus,
      launchAt: rawLaunchAt,
      autoLaunch,
      customNote: rawNote ? normalizeDisplayText(rawNote) : null,
      heroOrder,
      isSponsored,
      publishedLabel: normalizeDisplayText(String(raw.published_label || 'Live Now')),
    });
  }

  return slides
    .sort((a, b) => a.heroOrder - b.heroOrder || a.title.localeCompare(b.title))
    .slice(0, HERO_MAX_SLOTS);
}

const DIVISION_DEFAULT_THEME: Record<string, SkyAccentTheme> = {
  'Tribal Harvest Catering': 'crimson',
  'Feavi Creations': 'magenta',
  'Dominion Events': 'crimson',
  'First Pick Cooperative': 'emerald',
  'Hornbill AI 3D Map': 'violet',
  MyShop: 'cyan',
};

/**
 * Converts legacy hero broadcast items (from data.items or static broadcasts.json)
 * into PublicHeroBannerSlide entries when `hero_banners_configured` is false/missing.
 */
export function broadcastsToHeroSlides(items: SkyBroadcastItem[]): PublicHeroBannerSlide[] {
  return items.slice(0, HERO_MAX_SLOTS).map((item, idx) => ({
    id: item.id,
    sourceType: 'legacy_broadcast',
    title: normalizeDisplayText(item.heroHeadline || item.title),
    category: normalizeDisplayText(item.division || item.category),
    subtitle: normalizeDisplayText(item.heroHighlight || item.summary),
    url: item.ctaUrl,
    ctaLabel: normalizeDisplayText(item.ctaLabel || 'Learn More'),
    themeKey: item.accentTheme || DIVISION_DEFAULT_THEME[item.division] || 'emerald',
    mediaUrl: item.mediaUrl || null,
    effectiveStatus: 'live',
    launchAt: null,
    autoLaunch: false,
    customNote: null,
    heroOrder: idx + 1,
    isSponsored: Boolean(item.isSponsored),
    publishedLabel: normalizeDisplayText(item.publishedAt || 'Live Now'),
  }));
}
