/**
 * Live link verification: the server opens every candidate before it can be shown.
 * Catches dead, private, non-embeddable, paywalled or invented links (DECISIONS 020).
 */
import { thingId, type ThingItem } from '../../src/domain/things/contract';

import {
  hostOf,
  isBlockedHost,
  isSubstackHost,
  unsafeTerm,
  youtubeId,
  type Candidate,
} from './guardrails';

export type FetchLike = (
  url: string,
  init?: { headers?: Record<string, string>; signal?: AbortSignal },
) => Promise<{
  ok: boolean;
  status: number;
  url: string;
  headers: { get(name: string): string | null };
  text(): Promise<string>;
}>;

const UA = 'NuroCurator/1.0 (+https://github.com/joshbean3/Nuro)';
const TIMEOUT_MS = 8000;
const MAX_HTML = 400_000;

/** Phrases that mean the reader would hit a wall. Checked on the fetched HTML. */
const PAYWALL_MARKERS: RegExp[] = [
  /"isAccessibleForFree"\s*:\s*"?false/i,
  /this post is for paid subscribers/i,
  /"audience"\s*:\s*"only_paid"/i,
  /subscribe to (continue|keep) reading/i,
  /to continue reading,? (please )?(subscribe|sign in|log in)/i,
  /you('ve| have) reached your (free )?(article|story) limit/i,
  /create a free account to (continue|read)/i,
  /already a subscriber\? (sign|log) in/i,
];

async function get(
  fetchImpl: FetchLike,
  url: string,
): Promise<Awaited<ReturnType<FetchLike>> | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetchImpl(url, {
      headers: { 'user-agent': UA, accept: 'text/html,application/json' },
      signal: ctrl.signal,
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function meta(html: string, key: string): string | null {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["']${key}["']`,
    'i',
  );
  const m = html.match(re);
  return decode((m?.[1] ?? m?.[2] ?? '').trim()) || null;
}

function decode(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

const clip = (s: string | null, n: number) =>
  s && s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s;

export type VerifyResult = { ok: true; item: ThingItem } | { ok: false; reason: string };

export async function verifyCandidate(c: Candidate, fetchImpl: FetchLike): Promise<VerifyResult> {
  const base = {
    id: thingId(c.url),
    kind: c.kind,
    url: c.url,
    minutes: Math.round(c.minutes),
    topics: [c.topic].filter(Boolean).slice(0, 5),
    why: c.why_for_you.trim(),
    sample: false,
  };

  if (c.kind === 'video') {
    const id = youtubeId(c.url);
    if (!id) return { ok: false, reason: 'no video id' };
    const res = await get(
      fetchImpl,
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(c.url)}`,
    );
    if (!res || !res.ok)
      return {
        ok: false,
        reason: `oEmbed ${res?.status ?? 'unreachable'} (missing, private or not embeddable)`,
      };
    let data: { title?: string; author_name?: string };
    try {
      data = JSON.parse(await res.text());
    } catch {
      return { ok: false, reason: 'oEmbed returned invalid JSON' };
    }
    const title = data.title?.trim() || c.title;
    const term = unsafeTerm(`${title} ${data.author_name ?? ''}`);
    if (term) return { ok: false, reason: `unsafe term "${term}" in real title` };
    return {
      ok: true,
      item: {
        ...base,
        title: clip(title, 200)!,
        source: clip(data.author_name?.trim() || c.creator, 120)!,
        author: null,
        description: null,
        image: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        embedId: id,
      },
    };
  }

  const res = await get(fetchImpl, c.url);
  if (!res || !res.ok) return { ok: false, reason: `page ${res?.status ?? 'unreachable'}` };
  const finalHost = hostOf(res.url || c.url);
  if (!finalHost || isBlockedHost(finalHost))
    return { ok: false, reason: `redirected to ${finalHost ?? 'non-https'}` };
  const type = res.headers.get('content-type') ?? '';
  if (!type.includes('html'))
    return { ok: false, reason: `not an HTML page (${type || 'unknown'})` };
  const html = (await res.text()).slice(0, MAX_HTML);
  const wall = PAYWALL_MARKERS.find((re) => re.test(html));
  if (wall) return { ok: false, reason: `paywall marker ${wall.source}` };
  if (
    c.kind === 'newsletter' &&
    !isSubstackHost(finalHost) &&
    !/substackcdn\.com|substack\.com\/(api|embed)/i.test(html)
  ) {
    return { ok: false, reason: 'newsletter is not served by Substack' };
  }

  const title =
    meta(html, 'og:title') ?? html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() ?? c.title;
  const description = meta(html, 'og:description') ?? meta(html, 'description');
  const term = unsafeTerm(`${title} ${description ?? ''}`);
  if (term) return { ok: false, reason: `unsafe term "${term}" on page` };
  const image = meta(html, 'og:image') ?? meta(html, 'twitter:image');

  const source = clip(meta(html, 'og:site_name') ?? c.creator, 120)!;
  const author =
    c.kind === 'newsletter' && c.creator.trim() !== source.trim() ? clip(c.creator, 120) : null;
  return {
    ok: true,
    item: {
      ...base,
      title: clip(decode(title), 200)!,
      source,
      author,
      description: clip(description, 400),
      image: image && image.startsWith('https://') ? image : null,
      embedId: null,
    },
  };
}
