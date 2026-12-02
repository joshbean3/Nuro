import { daysBetween, type LocalDate } from '../time';

/** 3 Things (FRAMEWORK §9): one watch, one read, one listen. Hard cap of 3. */
export type ThingKind = 'watch' | 'read' | 'listen';
export const THING_KINDS: ThingKind[] = ['watch', 'read', 'listen'];

export type EvidenceLabel =
  'meta-analysis' | 'rct' | 'observational' | 'preprint' | 'essay' | 'talk';

export interface Thing {
  id: string;
  kind: ThingKind;
  title: string;
  source: string;
  url: string | null;
  minutes: number;
  topics: string[];
  evidence: EvidenceLabel;
  /** Placeholder content until the human-curated batch replaces it. */
  sample: boolean;
}

export interface Pick {
  thing: Thing;
  /** The interest that matched, for the "why this for you" line. Null = adjacent pick. */
  matched: string | null;
}

/**
 * One item per kind. Items matching the user's interests come first; one slot (rotating by
 * day) is reserved for an adjacent pick outside their interests, for novelty [CU01].
 * Deterministic per date so the list doesn't change when the app reopens.
 */
export function pickThree(
  things: readonly Thing[],
  interests: readonly string[],
  date: LocalDate,
): Pick[] {
  const day = Math.abs(daysBetween('2024-01-01', date));
  const adjacentKind = THING_KINDS[day % THING_KINDS.length];
  const picks: Pick[] = [];
  for (const kind of THING_KINDS) {
    const pool = things.filter((t) => t.kind === kind);
    if (!pool.length) continue;
    const matching = pool.filter((t) => t.topics.some((x) => interests.includes(x)));
    const others = pool.filter((t) => !matching.includes(t));
    const wantAdjacent = kind === adjacentKind && others.length > 0;
    const list = wantAdjacent || matching.length === 0 ? (others.length ? others : pool) : matching;
    const thing = list[day % list.length]!;
    picks.push({ thing, matched: thing.topics.find((x) => interests.includes(x)) ?? null });
  }
  return picks.slice(0, 3);
}
