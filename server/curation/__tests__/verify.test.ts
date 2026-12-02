import type { Candidate } from '../guardrails';
import { verifyCandidate, type FetchLike } from '../verify';

type Route = { status: number; body: string; type?: string; finalUrl?: string };

function fakeFetch(routes: Record<string, Route>): FetchLike {
  return async (url) => {
    const r = routes[url] ?? { status: 404, body: '' };
    return {
      ok: r.status >= 200 && r.status < 300,
      status: r.status,
      url: r.finalUrl ?? url,
      headers: {
        get: (n: string) => (n === 'content-type' ? (r.type ?? 'text/html; charset=utf-8') : null),
      },
      text: async () => r.body,
    };
  };
}

const video: Candidate = {
  kind: 'video',
  url: 'https://www.youtube.com/watch?v=abcdefghijk',
  title: 'Model title',
  creator: 'Model channel',
  minutes: 14,
  topic: 'focus',
  why_for_you: 'Fits your interest in focus.',
};
const oembed = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(video.url)}`;

const article: Candidate = {
  ...video,
  kind: 'article',
  url: 'https://example.org/essay',
  minutes: 10,
};
const page = (extra = '') =>
  `<html><head><meta property="og:title" content="The Real Title &amp; More"><meta property="og:site_name" content="Example Journal"><meta property="og:description" content="A calm essay."><meta property="og:image" content="https://example.org/i.jpg"></head><body>${extra}</body></html>`;

describe('verifyCandidate', () => {
  it('accepts a public, embeddable video and uses the real title and channel', async () => {
    const res = await verifyCandidate(
      video,
      fakeFetch({
        [oembed]: {
          status: 200,
          type: 'application/json',
          body: '{"title":"Real title","author_name":"Real channel"}',
        },
      }),
    );
    expect(res).toMatchObject({
      ok: true,
      item: { title: 'Real title', source: 'Real channel', embedId: 'abcdefghijk', sample: false },
    });
  });

  it('rejects a video that oEmbed cannot resolve (missing, private or not embeddable)', async () => {
    const res = await verifyCandidate(video, fakeFetch({ [oembed]: { status: 401, body: '' } }));
    expect(res).toMatchObject({ ok: false, reason: expect.stringMatching(/oEmbed 401/) });
  });

  it('accepts an open article and reads its metadata', async () => {
    const res = await verifyCandidate(
      article,
      fakeFetch({ [article.url]: { status: 200, body: page() } }),
    );
    expect(res).toMatchObject({
      ok: true,
      item: {
        title: 'The Real Title & More',
        source: 'Example Journal',
        description: 'A calm essay.',
        image: 'https://example.org/i.jpg',
      },
    });
  });

  it('rejects paywalled pages', async () => {
    const paid = page('<script type="application/ld+json">{"isAccessibleForFree": false}</script>');
    expect(
      await verifyCandidate(article, fakeFetch({ [article.url]: { status: 200, body: paid } })),
    ).toMatchObject({ ok: false });
    const substack = page('<p>This post is for paid subscribers</p>');
    expect(
      await verifyCandidate(article, fakeFetch({ [article.url]: { status: 200, body: substack } })),
    ).toMatchObject({ ok: false });
  });

  it('rejects dead links, non-HTML and redirects to blocked domains', async () => {
    expect(await verifyCandidate(article, fakeFetch({}))).toMatchObject({
      ok: false,
      reason: 'page 404',
    });
    expect(
      await verifyCandidate(
        article,
        fakeFetch({ [article.url]: { status: 200, body: '%PDF', type: 'application/pdf' } }),
      ),
    ).toMatchObject({ ok: false });
    expect(
      await verifyCandidate(
        article,
        fakeFetch({
          [article.url]: { status: 200, body: page(), finalUrl: 'https://www.nytimes.com/x' },
        }),
      ),
    ).toMatchObject({ ok: false, reason: expect.stringMatching(/redirected/) });
  });

  it('confirms custom-domain newsletters are served by Substack', async () => {
    const nl: Candidate = {
      ...article,
      kind: 'newsletter',
      url: 'https://www.example.com/p/a-post',
    };
    const onSubstack = page('<img src="https://substackcdn.com/image/fetch/x.png">');
    expect(
      await verifyCandidate(nl, fakeFetch({ [nl.url]: { status: 200, body: onSubstack } })),
    ).toMatchObject({ ok: true });
    expect(
      await verifyCandidate(nl, fakeFetch({ [nl.url]: { status: 200, body: page() } })),
    ).toMatchObject({
      ok: false,
      reason: 'newsletter is not served by Substack',
    });
  });

  it('rejects pages whose real content trips the safety screen', async () => {
    const bad = page().replace('A calm essay.', 'Our casino guide');
    expect(
      await verifyCandidate(article, fakeFetch({ [article.url]: { status: 200, body: bad } })),
    ).toMatchObject({ ok: false });
  });
});
