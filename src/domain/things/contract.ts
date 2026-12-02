import { z } from 'zod';

/**
 * The 3 Things wire contract, shared by the app and the curation server (DECISIONS 020).
 * Both sides validate against these schemas; nothing unvalidated reaches the screen.
 */
export const THING_KINDS = ['video', 'newsletter', 'article'] as const;
export type ThingKind = (typeof THING_KINDS)[number];

export const thingItemSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(THING_KINDS),
  url: z.string().url().startsWith('https://'),
  title: z.string().min(1).max(200),
  /** Channel, publication or site name. */
  source: z.string().min(1).max(120),
  author: z.string().max(120).nullable(),
  minutes: z.number().int().min(1).max(60).nullable(),
  description: z.string().max(400).nullable(),
  image: z.string().url().startsWith('https://').nullable(),
  /** YouTube video id, for inline playback. */
  embedId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{6,20}$/)
    .nullable(),
  topics: z.array(z.string().max(40)).max(5),
  /** One line, written by the curator: why this, for this person. Never a summary of the work. */
  why: z.string().max(200),
  /** Bundled fallback content rather than a live, verified pick. */
  sample: z.boolean(),
});
export type ThingItem = z.infer<typeof thingItemSchema>;

export const curationRequestSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  interests: z.array(z.string().min(1).max(40)).max(8),
  /** Recently shown URLs, so the 3 don't repeat day to day. */
  exclude: z.array(z.string().max(500)).max(60),
});
export type CurationRequest = z.infer<typeof curationRequestSchema>;

export const curationResponseSchema = z.object({
  date: z.string(),
  items: z.array(thingItemSchema).max(3),
  generator: z.enum(['claude', 'sample']),
});
export type CurationResponse = z.infer<typeof curationResponseSchema>;

/** Stable id from a URL (FNV-1a), so "done" and "saved" survive refetches. */
export function thingId(url: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < url.length; i++) {
    h ^= url.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `t${(h >>> 0).toString(36)}`;
}
