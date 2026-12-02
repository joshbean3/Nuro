import { create } from 'zustand';

import { settingsRepo } from '@/data/settings';
import { thingsRepo } from '@/data/things';
import { THING_KINDS, curationResponseSchema } from '@/domain/things/contract';
import { today } from '@/domain/time';

import { appClock } from './clock';

/**
 * Fetches today's 3 Things from the curation endpoint (DECISIONS 020). Called on every app
 * open; it only hits the network when today's 3 are not already on the device, so the 3 stay
 * stable through the day. The app never holds an API key; it only ever sees verified picks.
 */
export type CurationStatus = 'idle' | 'loading' | 'ready' | 'unconfigured' | 'failed';

export const useCurationStatus = create<{
  status: CurationStatus;
  set: (s: CurationStatus) => void;
}>((set) => ({
  status: 'idle',
  set: (status) => set({ status }),
}));

const ENDPOINT = process.env.EXPO_PUBLIC_CURATION_URL;
/** Research with web search can take a while; the Library shows a calm loading state. */
const TIMEOUT_MS = 150_000;
let inFlight: Promise<void> | null = null;

export function curationConfigured(): boolean {
  return !!ENDPOINT;
}

export function ensureTodaysThings(opts: { force?: boolean } = {}): Promise<void> {
  if (inFlight) return inFlight;
  const date = today(appClock);
  const have = thingsRepo.kindsOn(date);
  if (!opts.force && THING_KINDS.every((k) => have.includes(k))) {
    useCurationStatus.getState().set('ready');
    return Promise.resolve();
  }
  if (!ENDPOINT) {
    useCurationStatus.getState().set('unconfigured');
    return Promise.resolve();
  }
  useCurationStatus.getState().set('loading');
  inFlight = (async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          date,
          interests: settingsRepo.get('interests'),
          exclude: thingsRepo.recentUrls(date),
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`curation ${res.status}`);
      const parsed = curationResponseSchema.safeParse(await res.json());
      if (!parsed.success) throw new Error('curation response failed validation');
      // Keep slots already filled today; add any newly verified kinds.
      const fresh = parsed.data.items.filter((i) => !have.includes(i.kind));
      if (fresh.length) thingsRepo.store(date, fresh, new Date().toISOString());
      const now = thingsRepo.kindsOn(date);
      useCurationStatus
        .getState()
        .set(THING_KINDS.every((k) => now.includes(k)) ? 'ready' : 'failed');
    } catch {
      useCurationStatus.getState().set('failed');
    } finally {
      clearTimeout(timer);
      inFlight = null;
    }
  })();
  return inFlight;
}
