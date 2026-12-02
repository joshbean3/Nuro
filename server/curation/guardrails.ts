/**
 * Deterministic guardrails for curated picks (FRAMEWORK §9, DECISIONS 020). These run on every
 * candidate the model returns, before any network verification. The prompt asks for the same
 * things; this layer does not trust that it was followed.
 */
import type { ThingKind } from '../../src/domain/things/contract';

/** Hard paywalls, metered paywalls, login walls and low-signal feeds. Blocked at search time too. */
export const BLOCKED_DOMAINS = [
  'nytimes.com',
  'wsj.com',
  'ft.com',
  'economist.com',
  'bloomberg.com',
  'washingtonpost.com',
  'theatlantic.com',
  'newyorker.com',
  'wired.com',
  'hbr.org',
  'businessinsider.com',
  'thetimes.co.uk',
  'telegraph.co.uk',
  'medium.com',
  'scientificamerican.com',
  'newscientist.com',
  'tiktok.com',
  'instagram.com',
  'facebook.com',
  'x.com',
  'twitter.com',
  'reddit.com',
  'quora.com',
  'pinterest.com',
];

/** Terms that never belong in a calm, safe daily feed. Matched on whole words, case-insensitive. */
const UNSAFE_TERMS = [
  'porn',
  'nsfw',
  'onlyfans',
  'nude',
  'gore',
  'beheading',
  'suicide method',
  'self-harm',
  'pro-ana',
  'kill yourself',
  'white power',
  'jihad',
  'casino',
  'betting tips',
  'crypto pump',
  'get rich quick',
  'miracle cure',
  'cures cancer',
  'detox your brain',
  'rewire your brain',
];

export const LIMITS = { videoMinutes: 30, readingMinutes: 25 } as const;

export function hostOf(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return null;
    return u.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}

function matchesDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

export function isBlockedHost(host: string): boolean {
  return BLOCKED_DOMAINS.some((d) => matchesDomain(host, d));
}

export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null;
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v');
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([A-Za-z0-9_-]{6,20})/);
      return m?.[2] ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

export function kindMatchesHost(kind: ThingKind, host: string, url: string): boolean {
  const isYouTube = youtubeId(url) !== null;
  const isSubstack = matchesDomain(host, 'substack.com');
  if (kind === 'video') return isYouTube && !url.includes('/shorts/');
  // Substack posts live at /p/<slug>, on *.substack.com or a custom domain. Custom domains
  // are confirmed during verification (the page must be served by Substack).
  if (kind === 'newsletter') return !isYouTube && /\/p\/[^/]+/.test(new URL(url).pathname);
  return !isYouTube && !isSubstack;
}

export function isSubstackHost(host: string): boolean {
  return matchesDomain(host, 'substack.com');
}

export function unsafeTerm(text: string): string | null {
  const lower = text.toLowerCase();
  return (
    UNSAFE_TERMS.find((t) =>
      new RegExp(`(^|[^a-z])${t.replace(/[-]/g, '\\-')}([^a-z]|$)`).test(lower),
    ) ?? null
  );
}

export interface Candidate {
  kind: ThingKind;
  url: string;
  title: string;
  creator: string;
  minutes: number;
  topic: string;
  why_for_you: string;
}

/** Returns why a candidate is rejected, or null if it passes every deterministic check. */
export function rejectReason(c: Candidate, exclude: ReadonlySet<string>): string | null {
  const host = hostOf(c.url);
  if (!host) return 'not an https URL';
  if (exclude.has(c.url)) return 'shown recently';
  if (isBlockedHost(host)) return `blocked domain ${host}`;
  if (!kindMatchesHost(c.kind, host, c.url)) return `${c.kind} cannot come from ${host}`;
  const term = unsafeTerm(`${c.title} ${c.creator} ${c.why_for_you}`);
  if (term) return `unsafe term "${term}"`;
  const limit = c.kind === 'video' ? LIMITS.videoMinutes : LIMITS.readingMinutes;
  if (!Number.isFinite(c.minutes) || c.minutes < 1 || c.minutes > limit)
    return `length ${c.minutes} min over ${limit}`;
  if (c.why_for_you.length > 200) return 'why line too long';
  return null;
}
