/**
 * The 3 Things curator (FRAMEWORK §9, DECISIONS 020): Claude researches with web search and
 * submits ranked candidates through a strict tool; every candidate then passes deterministic
 * guardrails and live verification. Only verified picks are returned.
 */
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

import {
  THING_KINDS,
  type CurationRequest,
  type CurationResponse,
  type ThingItem,
} from '../../src/domain/things/contract';

import { BLOCKED_DOMAINS, rejectReason, type Candidate } from './guardrails';
import { SUBMIT_PICKS_TOOL, SYSTEM_PROMPT, userPrompt } from './prompt';
import { verifyCandidate, type FetchLike } from './verify';

export const MODEL = 'claude-opus-5-5';
const MAX_TURNS = 6;

const candidateSchema = z.object({
  kind: z.enum(THING_KINDS),
  url: z.string(),
  title: z.string(),
  creator: z.string(),
  minutes: z.number(),
  topic: z.string(),
  why_for_you: z.string(),
});

export interface CurateDeps {
  client: Pick<Anthropic, 'beta'>;
  fetch: FetchLike;
  log?: (msg: string) => void;
}

/** Ask Claude for ranked candidates. Returns [] on refusal or if it never submits. */
export async function research(req: CurationRequest, deps: CurateDeps): Promise<Candidate[]> {
  const log = deps.log ?? (() => undefined);
  const messages: Anthropic.Beta.Messages.BetaMessageParam[] = [
    { role: 'user', content: userPrompt(req) },
  ];
  let nudged = false;

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const res = await deps.client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium' },
      system: SYSTEM_PROMPT,
      tools: [
        {
          type: 'web_search_20260209',
          name: 'web_search',
          max_uses: 12,
          blocked_domains: BLOCKED_DOMAINS,
        },
        SUBMIT_PICKS_TOOL,
      ],
      tool_choice: { type: 'auto' },
      messages,
    });
    log(
      `turn ${turn + 1}: stop=${res.stop_reason} model=${res.model} in=${res.usage.input_tokens} out=${res.usage.output_tokens}`,
    );

    if (res.stop_reason === 'refusal') {
      log(`refused: ${res.stop_details?.category ?? 'unknown'}`);
      return [];
    }

    const submit = res.content.find(
      (b): b is Anthropic.Beta.Messages.BetaToolUseBlock =>
        b.type === 'tool_use' && b.name === SUBMIT_PICKS_TOOL.name,
    );
    if (submit) {
      const parsed = z.object({ picks: z.array(candidateSchema) }).safeParse(submit.input);
      if (!parsed.success) {
        log(`submit_picks input invalid: ${parsed.error.message}`);
        return [];
      }
      return parsed.data.picks;
    }

    messages.push({ role: 'assistant', content: res.content });
    if (res.stop_reason === 'pause_turn') continue; // server-side search loop paused; resend to resume
    if (nudged) break;
    nudged = true;
    messages.push({ role: 'user', content: 'Call submit_picks now with your ranked candidates.' });
  }
  log('no submit_picks call');
  return [];
}

/** Full pipeline: research, guardrails, live verification, best verified pick per kind. */
export async function curate(req: CurationRequest, deps: CurateDeps): Promise<CurationResponse> {
  const log = deps.log ?? (() => undefined);
  const exclude = new Set(req.exclude);
  const candidates = await research(req, deps);

  const passing = candidates.filter((c) => {
    const reason = rejectReason(c, exclude);
    if (reason) log(`rejected ${c.url}: ${reason}`);
    return !reason;
  });

  const results = await Promise.all(passing.map((c) => verifyCandidate(c, deps.fetch)));
  const verified: ThingItem[] = [];
  results.forEach((r, i) => {
    if (r.ok) verified.push(r.item);
    else log(`unverified ${passing[i]!.url}: ${r.reason}`);
  });

  const items = THING_KINDS.map((kind) => verified.find((v) => v.kind === kind)).filter(
    (v): v is ThingItem => v !== undefined,
  );
  return { date: req.date, items, generator: 'claude' };
}
