import {
  hostOf,
  isBlockedHost,
  kindMatchesHost,
  rejectReason,
  unsafeTerm,
  youtubeId,
  type Candidate,
} from '../guardrails';

const c = (over: Partial<Candidate>): Candidate => ({
  kind: 'article',
  url: 'https://paulgraham.com/greatwork.html',
  title: 'How to Do Great Work',
  creator: 'Paul Graham',
  minutes: 20,
  topic: 'craft',
  why_for_you: 'A long look at doing work you care about.',
  ...over,
});

describe('guardrails', () => {
  it('requires https', () => {
    expect(hostOf('http://example.com/a')).toBeNull();
    expect(rejectReason(c({ url: 'http://example.com/a' }), new Set())).toBe('not an https URL');
  });

  it('blocks paywalled and low-signal domains, including subdomains', () => {
    expect(isBlockedHost('nytimes.com')).toBe(true);
    expect(isBlockedHost('cooking.nytimes.com')).toBe(true);
    expect(isBlockedHost('medium.com')).toBe(true);
    expect(isBlockedHost('notnytimes.com')).toBe(false);
    expect(rejectReason(c({ url: 'https://www.wsj.com/articles/x' }), new Set())).toMatch(
      /blocked domain/,
    );
  });

  it('matches each kind to its host', () => {
    const yt = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    expect(youtubeId(yt)).toBe('dQw4w9WgXcQ');
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(kindMatchesHost('video', 'youtube.com', yt)).toBe(true);
    expect(
      kindMatchesHost('video', 'youtube.com', 'https://www.youtube.com/shorts/abcdefghijk'),
    ).toBe(false);
    expect(
      kindMatchesHost(
        'newsletter',
        'astralcodexten.substack.com',
        'https://astralcodexten.substack.com/p/a-post',
      ),
    ).toBe(true);
    expect(
      kindMatchesHost(
        'newsletter',
        'astralcodexten.substack.com',
        'https://astralcodexten.substack.com/',
      ),
    ).toBe(false);
    expect(kindMatchesHost('article', 'youtube.com', yt)).toBe(false);
    expect(rejectReason(c({ kind: 'video' }), new Set())).toMatch(/video cannot come from/);
  });

  it('screens unsafe terms on whole words', () => {
    expect(unsafeTerm('A casino night')).toBe('casino');
    expect(unsafeTerm('Rewire your brain in 7 days')).toBe('rewire your brain');
    expect(unsafeTerm('Occasionally useful')).toBeNull();
    expect(rejectReason(c({ title: 'Miracle cure for focus' }), new Set())).toMatch(/unsafe term/);
  });

  it('enforces length limits and recency', () => {
    expect(rejectReason(c({ minutes: 90 }), new Set())).toMatch(/length/);
    expect(rejectReason(c({}), new Set(['https://paulgraham.com/greatwork.html']))).toBe(
      'shown recently',
    );
    expect(rejectReason(c({}), new Set())).toBeNull();
  });
});
