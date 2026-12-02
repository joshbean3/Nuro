/**
 * HTTP-agnostic request handler shared by the dev server and the Supabase function.
 * Validates input, serves from cache, and never leaks errors or prompts to the client.
 */
import { curationRequestSchema, type CurationResponse } from '../../src/domain/things/contract';

import { curate, type CurateDeps } from './curate';
import { PROMPT_VERSION } from './prompt';

export interface Cache {
  get(key: string): Promise<CurationResponse | null>;
  set(key: string, value: CurationResponse): Promise<void>;
}

export function memoryCache(): Cache {
  const m = new Map<string, CurationResponse>();
  return { get: async (k) => m.get(k) ?? null, set: async (k, v) => void m.set(k, v) };
}

export function cacheKey(date: string, interests: readonly string[]): string {
  return `${PROMPT_VERSION}|${date}|${[...interests]
    .map((s) => s.toLowerCase())
    .sort()
    .join(',')}`;
}

export async function handleCuration(
  body: unknown,
  deps: CurateDeps & { cache: Cache },
): Promise<{ status: number; json: unknown }> {
  const parsed = curationRequestSchema.safeParse(body);
  if (!parsed.success) return { status: 400, json: { error: 'invalid request' } };
  const req = parsed.data;
  const key = cacheKey(req.date, req.interests);
  const hit = await deps.cache.get(key);
  if (hit) return { status: 200, json: hit };
  try {
    const res = await curate(req, deps);
    if (res.items.length > 0) await deps.cache.set(key, res);
    return { status: 200, json: res };
  } catch (err) {
    deps.log?.(`curation failed: ${err instanceof Error ? err.message : String(err)}`);
    return { status: 502, json: { error: 'curation unavailable' } };
  }
}
