import { curate, research, type CurateDeps } from '../curate';
import { cacheKey, handleCuration, memoryCache } from '../handler';
import type { FetchLike } from '../verify';

const REQ = { date: '2026-12-02', interests: ['focus'], exclude: [] };

function pick(kind: string, url: string, extra: Record<string, unknown> = {}) {
  return {
    kind,
    url,
    title: `${kind} title`,
    creator: 'Creator',
    minutes: 12,
    topic: 'focus',
    why_for_you: 'Fits focus.',
    ...extra,
  };
}

/** A fake Anthropic client that replays scripted responses and records requests. */
function fakeClient(responses: object[]) {
  const calls: any[] = [];
  const client = {
    beta: {
      messages: {
        create: async (params: any) => {
          calls.push(params);
          const next = responses.shift();
          if (!next) throw new Error('no more scripted responses');
          return {
            model: 'claude-opus-5-5',
            usage: { input_tokens: 1, output_tokens: 1 },
            stop_details: null,
            ...next,
          };
        },
      },
    },
  } as unknown as CurateDeps['client'];
  return { client, calls };
}

const submit = (picks: object[]) => ({
  stop_reason: 'tool_use',
  content: [{ type: 'tool_use', id: 'tu_1', name: 'submit_picks', input: { picks } }],
});

const okFetch: FetchLike = async (url) => ({
  ok: !url.includes('dead'),
  status: url.includes('dead') ? 404 : 200,
  url,
  headers: {
    get: (n) =>
      n === 'content-type' ? (url.includes('oembed') ? 'application/json' : 'text/html') : null,
  },
  text: async () =>
    url.includes('oembed')
      ? '{"title":"A real video","author_name":"A channel"}'
      : '<meta property="og:title" content="A real page">',
});

describe('research loop', () => {
  it('sends the expected request shape and resumes a paused turn', async () => {
    const { client, calls } = fakeClient([
      { stop_reason: 'pause_turn', content: [{ type: 'text', text: 'searching' }] },
      submit([pick('article', 'https://example.org/a')]),
    ]);
    const picks = await research(REQ, { client, fetch: okFetch });
    expect(picks).toHaveLength(1);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toMatchObject({
      model: 'claude-opus-5-5',
      fallbacks: 'default',
      betas: ['server-side-fallback-2026-07-01'],
      tool_choice: { type: 'auto' },
    });
    expect(calls[0].tools[0]).toMatchObject({ type: 'web_search_20260209', name: 'web_search' });
    expect(calls[0].tools[0].blocked_domains).toContain('nytimes.com');
    expect(calls[0].tools[1]).toMatchObject({ name: 'submit_picks', strict: true });
    expect(calls[1].messages.at(-1).role).toBe('assistant'); // resumed without an extra user turn
  });

  it('returns nothing on refusal', async () => {
    const { client } = fakeClient([
      { stop_reason: 'refusal', content: [], stop_details: { category: 'general_harms' } },
    ]);
    expect(await research(REQ, { client, fetch: okFetch })).toEqual([]);
  });

  it('nudges once if the model ends without submitting', async () => {
    const { client, calls } = fakeClient([
      { stop_reason: 'end_turn', content: [{ type: 'text', text: 'done' }] },
      submit([pick('article', 'https://example.org/a')]),
    ]);
    expect(await research(REQ, { client, fetch: okFetch })).toHaveLength(1);
    expect(calls[1].messages.at(-1)).toMatchObject({ role: 'user' });
  });
});

describe('curate pipeline', () => {
  it('keeps the best verified pick per kind and drops failures', async () => {
    const { client } = fakeClient([
      submit([
        pick('video', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'),
        pick('newsletter', 'https://dead.substack.com/p/gone'), // fails verification
        pick('newsletter', 'https://good.substack.com/p/post'),
        pick('article', 'https://www.nytimes.com/paywalled'), // blocked by guardrails
        pick('article', 'https://example.org/open'),
        pick('article', 'https://example.org/casino', { title: 'Casino tips' }), // unsafe
      ]),
    ]);
    const res = await curate(REQ, { client, fetch: okFetch });
    expect(res.items.map((i) => [i.kind, i.url])).toEqual([
      ['video', 'https://www.youtube.com/watch?v=aaaaaaaaaaa'],
      ['newsletter', 'https://good.substack.com/p/post'],
      ['article', 'https://example.org/open'],
    ]);
    expect(res.generator).toBe('claude');
  });
});

describe('handler', () => {
  it('rejects invalid requests without calling the model', async () => {
    const { client, calls } = fakeClient([]);
    const out = await handleCuration(
      { date: 'nope' },
      { client, fetch: okFetch, cache: memoryCache() },
    );
    expect(out.status).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it('serves repeat requests from cache (one research run per day and interest set)', async () => {
    const { client, calls } = fakeClient([submit([pick('article', 'https://example.org/open')])]);
    const cache = memoryCache();
    await handleCuration(REQ, { client, fetch: okFetch, cache });
    const again = await handleCuration(
      { ...REQ, interests: ['FOCUS'] },
      { client, fetch: okFetch, cache },
    );
    expect(again.status).toBe(200);
    expect(calls).toHaveLength(1);
    expect(cacheKey('2026-12-02', ['b', 'a'])).toBe(cacheKey('2026-12-02', ['A', 'B']));
  });

  it('returns 502 without details when the model call fails', async () => {
    const { client } = fakeClient([]); // create() throws
    const out = await handleCuration(REQ, { client, fetch: okFetch, cache: memoryCache() });
    expect(out).toEqual({ status: 502, json: { error: 'curation unavailable' } });
  });
});
