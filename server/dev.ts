/**
 * Local curation server for development: `pnpm curation:dev`.
 * Credentials come from the environment (ANTHROPIC_API_KEY or an `ant auth login` profile);
 * nothing is ever sent to the app except verified picks.
 */
import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';

import { handleCuration, memoryCache } from './curation/handler';

const PORT = Number(process.env.CURATION_PORT ?? 8787);
/**
 * CURATION_FIXTURE=1 swaps the model's research for server/fixtures/candidates.json (no API key
 * needed). Guardrails and live link verification still run for real. Dev only; never deployed.
 */
const fixture = process.env.CURATION_FIXTURE === '1';
const client = fixture ? fixtureClient() : new Anthropic();

function fixtureClient(): Pick<Anthropic, 'beta'> {
  const { picks } = JSON.parse(
    readFileSync(join(process.cwd(), 'server/fixtures/candidates.json'), 'utf8'),
  );
  const create = async () => ({
    model: 'fixture',
    stop_reason: 'tool_use',
    stop_details: null,
    usage: { input_tokens: 0, output_tokens: 0 },
    content: [{ type: 'tool_use', id: 'fixture', name: 'submit_picks', input: { picks } }],
  });
  return { beta: { messages: { create } } } as unknown as Pick<Anthropic, 'beta'>;
}
const cache = memoryCache();
const log = (msg: string) => console.log(`[curation] ${msg}`);

createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/three-things') {
    res.writeHead(404).end();
    return;
  }
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 20_000) {
      res.writeHead(413).end();
      return;
    }
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    res.writeHead(400, { 'content-type': 'application/json' }).end('{"error":"invalid json"}');
    return;
  }
  const started = Date.now();
  const out = await handleCuration(body, { client, fetch: (u, i) => fetch(u, i), cache, log });
  log(`${out.status} in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  res.writeHead(out.status, { 'content-type': 'application/json' }).end(JSON.stringify(out.json));
}).listen(PORT, () =>
  log(
    `listening on http://localhost:${PORT}/three-things${fixture ? ' (fixture mode: no model calls)' : ''}`,
  ),
);
