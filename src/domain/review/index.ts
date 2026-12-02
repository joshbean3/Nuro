import { createEmptyCard, fsrs, Rating, type Card as FsrsCard, type Grade } from 'ts-fsrs';

/**
 * Spaced review (FRAMEWORK §10). FSRS via ts-fsrs, target retention 0.90 [SR08].
 * Cards are the user's own words. Limits keep review to about 3 minutes a day.
 */
export const REVIEW = { retention: 0.9, newPerDay: 5, reviewsPerDay: 20 } as const;

export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
const GRADE: Record<ReviewGrade, Grade> = {
  again: Rating.Again,
  hard: Rating.Hard,
  good: Rating.Good,
  easy: Rating.Easy,
};

/** Serializable FSRS state (dates as ISO strings) for SQLite. */
export type CardState = Omit<FsrsCard, 'due' | 'last_review'> & {
  due: string;
  last_review: string | null;
};

export interface ReviewCard {
  id: string;
  prompt: string;
  answer: string;
  topic: string;
  createdAt: string;
  state: CardState;
}

const scheduler = fsrs({ request_retention: REVIEW.retention, enable_fuzz: false });

function toFsrs(s: CardState): FsrsCard {
  return {
    ...s,
    due: new Date(s.due),
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  } as FsrsCard;
}

function fromFsrs(c: FsrsCard): CardState {
  return {
    ...c,
    due: c.due.toISOString(),
    last_review: c.last_review ? c.last_review.toISOString() : null,
  };
}

export function newCardState(now: Date): CardState {
  return fromFsrs(createEmptyCard(now));
}

export function grade(state: CardState, g: ReviewGrade, now: Date): CardState {
  return fromFsrs(scheduler.next(toFsrs(state), now, GRADE[g]).card);
}

export function isNew(c: ReviewCard): boolean {
  return c.state.reps === 0;
}

/**
 * Today's queue: due cards first (up to the review limit), then new cards (up to the new limit),
 * minus what was already done today, interleaved by topic so similar cards don't cluster [SR06].
 */
export function todaysQueue(
  cards: readonly ReviewCard[],
  now: Date,
  doneToday: { reviews: number; news: number },
): ReviewCard[] {
  const nowIso = now.toISOString();
  const due = cards
    .filter((c) => !isNew(c) && c.state.due <= nowIso)
    .sort((a, b) => a.state.due.localeCompare(b.state.due))
    .slice(0, Math.max(0, REVIEW.reviewsPerDay - doneToday.reviews));
  const fresh = cards
    .filter(isNew)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(0, Math.max(0, REVIEW.newPerDay - doneToday.news));
  return interleave([...due, ...fresh]);
}

/** Round-robin across topics, keeping each topic's internal order. */
export function interleave(cards: readonly ReviewCard[]): ReviewCard[] {
  const groups = new Map<string, ReviewCard[]>();
  for (const c of cards) {
    if (!groups.has(c.topic)) groups.set(c.topic, []);
    groups.get(c.topic)!.push(c);
  }
  const out: ReviewCard[] = [];
  const lists = [...groups.values()];
  while (lists.some((l) => l.length)) for (const l of lists) if (l.length) out.push(l.shift()!);
  return out;
}
