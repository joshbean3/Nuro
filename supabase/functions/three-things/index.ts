/**
 * Production host for the curator (Supabase Edge Function, Deno). Same handler as the dev
 * server. Secrets: ANTHROPIC_API_KEY set with `supabase secrets set`. Cache: curated_picks table.
 */
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

import { handleCuration, type Cache } from '../../../server/curation/handler.ts';
import type { CurationResponse } from '../../../src/domain/things/contract.ts';

const client = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

const cache: Cache = {
  async get(key) {
    const { data } = await db.from('curated_picks').select('payload').eq('key', key).maybeSingle();
    return (data?.payload as CurationResponse | undefined) ?? null;
  },
  async set(key, value) {
    await db
      .from('curated_picks')
      .upsert({ key, payload: value, created_at: new Date().toISOString() });
  },
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'invalid json' }, { status: 400 });
  }
  const out = await handleCuration(body, {
    client,
    fetch: (u, i) => fetch(u, i),
    cache,
    log: console.log,
  });
  return Response.json(out.json, { status: out.status });
});
