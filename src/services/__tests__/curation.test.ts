import type { ThingItem } from '@/domain/things/contract';

const item = (kind: ThingItem['kind'], n = 1): ThingItem => ({
  id: `${kind}${n}`,
  kind,
  url: `https://example.org/${kind}/${n}`,
  title: `${kind} ${n}`,
  source: 'Source',
  author: null,
  minutes: 10,
  description: null,
  image: null,
  embedId: kind === 'video' ? 'abcdefghijk' : null,
  topics: ['focus'],
  why: 'Fits focus.',
  sample: false,
});

/** Load the service fresh with a given endpoint (it reads the env at import). */
function load(endpoint: string | undefined) {
  if (endpoint) process.env.EXPO_PUBLIC_CURATION_URL = endpoint;
  else delete process.env.EXPO_PUBLIC_CURATION_URL;
  let mod!: typeof import('../curation');
  let repo!: typeof import('@/data/things');
  jest.isolateModules(() => {
    // The isolated copy has its own db handle; give it the in-memory database.
    require('@/data/db').setDbForTests(require('@/data/testDb').openTestDb());
    mod = require('../curation');
    repo = require('@/data/things');
  });
  return { ...mod, thingsRepo: repo.thingsRepo };
}

function respond(items: ThingItem[], status = 200) {
  return jest.fn(async () => ({
    ok: status === 200,
    status,
    json: async () => ({ date: 'x', items, generator: 'claude' }),
  }));
}

describe('ensureTodaysThings', () => {
  it('reports unconfigured and shows nothing when no endpoint is set', async () => {
    const s = load(undefined);
    global.fetch = respond([]) as never;
    await s.ensureTodaysThings();
    expect(s.useCurationStatus.getState().status).toBe('unconfigured');
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('fetches once, stores the verified 3, and does not refetch the same day', async () => {
    const s = load('http://localhost:8787/three-things');
    global.fetch = respond([item('video'), item('newsletter'), item('article')]) as never;
    await s.ensureTodaysThings();
    expect(s.useCurationStatus.getState().status).toBe('ready');
    const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    expect(body).toMatchObject({ interests: [], exclude: [] });
    await s.ensureTodaysThings();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('keeps filled slots and adds only missing kinds on retry', async () => {
    const s = load('http://localhost:8787/three-things');
    global.fetch = respond([item('video'), item('article')]) as never;
    await s.ensureTodaysThings();
    expect(s.useCurationStatus.getState().status).toBe('failed');
    global.fetch = respond([item('video', 2), item('newsletter'), item('article', 2)]) as never;
    await s.ensureTodaysThings({ force: true });
    const date = require('@/domain/time').today(require('@/services/clock').appClock);
    const titles = s.thingsRepo
      .itemsOn(date)
      .map((i) => i.title)
      .sort();
    expect(titles).toEqual(['article 1', 'newsletter 1', 'video 1']); // today's picks stay steady
    expect(s.useCurationStatus.getState().status).toBe('ready');
  });

  it('rejects responses that fail validation', async () => {
    const s = load('http://localhost:8787/three-things');
    global.fetch = respond([{ ...item('article'), url: 'http://not-https.example' }]) as never;
    await s.ensureTodaysThings();
    expect(s.useCurationStatus.getState().status).toBe('failed');
  });

  it('treats server errors as failed, never crashing', async () => {
    const s = load('http://localhost:8787/three-things');
    global.fetch = respond([], 502) as never;
    await s.ensureTodaysThings();
    expect(s.useCurationStatus.getState().status).toBe('failed');
  });
});
