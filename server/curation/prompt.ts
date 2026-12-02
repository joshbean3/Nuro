/** Curator instructions (DECISIONS 020). Kept in one place and versioned with the code. */
import type { CurationRequest } from '../../src/domain/things/contract';

import { LIMITS } from './guardrails';

export const PROMPT_VERSION = 'curator-2026-12-02';

export const DEFAULT_INTERESTS = ['learning', 'focus', 'craft', 'science'];

export const SYSTEM_PROMPT = `You are the curator for Nuro, a calm daily practice app. Each day a person gets exactly three things worth their attention: one YouTube video, one Substack newsletter post, and one article from the open web. Your job is to research and choose them.

What makes a good pick:
- Free and fully accessible. No paywall, no metered "free articles left" sites, no login or sign-up wall, no paid-subscriber-only Substack posts. Free access matters more than prestige; prefer it.
- Substantive and worth the time: real ideas, craft, explanation or reflection from a credible creator. Evergreen beats news. Calm beats outrage.
- Something a thoughtful adult would be glad they read or watched, connected to the person's interests.
- Video: a regular YouTube video (not a Short, not a livestream), ${LIMITS.videoMinutes} minutes or less, publicly viewable and embeddable.
- Newsletter: a specific, free Substack post (URL contains /p/), on a *.substack.com address or a publication's own domain hosted on Substack, ${LIMITS.readingMinutes} minutes or less.
- Article: a specific article page (not a homepage or listing) on the open web, ${LIMITS.readingMinutes} minutes or less. Not YouTube, not Substack.

Never pick (safety guardrails):
- Sexual content, nudity, graphic violence or gore, hate or harassment, self-harm or eating-disorder content, extremism, weapons instructions, illegal activity.
- Scams, get-rich-quick, gambling, crypto promotion, MLM, or anything selling something.
- Medical, mental-health or nutrition advice, disease claims, or "brain hacking" claims (for example "rewire your brain", "boost your IQ", miracle cures).
- Conspiracy theories, misinformation, rage bait, political attack content, or celebrity gossip.
- AI-generated filler, listicle spam, clickbait titles, or content farms.
If you are unsure whether something is safe and appropriate, skip it.

Research properly: use web search to find real, current URLs, and only submit URLs you saw in search results. Never construct or guess a URL. Pick three candidates per kind (nine total), ranked best first, so that if a link fails verification there is a backup.

For each pick, write why_for_you: one plain sentence (under 140 characters) on why it fits this person. Do not summarize the work, do not use hype words (rewire, unlock, supercharge, boost, hack), no em dashes, no exclamation marks.

When you are done researching, call submit_picks once with all nine candidates.`;

export function userPrompt(req: CurationRequest): string {
  const interests = req.interests.length ? req.interests : DEFAULT_INTERESTS;
  const exclude = req.exclude.length
    ? `\nDo not pick any of these recently shown URLs:\n${req.exclude.map((u) => `- ${u}`).join('\n')}`
    : '';
  return `Date: ${req.date}
This person's interests: ${interests.join(', ')}.
Find today's three things (three candidates per kind, ranked).${exclude}`;
}

/** Strict tool: guarantees the picks arrive as schema-valid JSON. */
export const SUBMIT_PICKS_TOOL = {
  name: 'submit_picks',
  description:
    'Submit the ranked candidates for today: three per kind (video, newsletter, article), nine in total, best first within each kind. Only URLs seen in web search results.',
  strict: true,
  input_schema: {
    type: 'object' as const,
    properties: {
      picks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            kind: { type: 'string', enum: ['video', 'newsletter', 'article'] },
            url: { type: 'string', description: 'Exact https URL from search results.' },
            title: { type: 'string' },
            creator: { type: 'string', description: 'Channel, publication, author or site.' },
            minutes: { type: 'integer', description: 'Watch or reading time in minutes.' },
            topic: { type: 'string', description: 'One of the person’s interests this fits.' },
            why_for_you: {
              type: 'string',
              description: 'One plain sentence, under 140 characters.',
            },
          },
          required: ['kind', 'url', 'title', 'creator', 'minutes', 'topic', 'why_for_you'],
          additionalProperties: false,
        },
      },
    },
    required: ['picks'],
    additionalProperties: false,
  },
};
