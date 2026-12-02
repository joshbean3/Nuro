import { REVIEW, grade, interleave, newCardState, todaysQueue, type ReviewCard } from '..';

const NOW = new Date('2024-01-10T12:00:00Z');

function card(id: string, topic = 't', over: Partial<ReviewCard['state']> = {}): ReviewCard {
  return {
    id,
    prompt: id,
    answer: id,
    topic,
    createdAt: `2024-01-01T00:00:0${id.length}Z`,
    state: { ...newCardState(new Date('2024-01-01T00:00:00Z')), ...over },
  };
}

describe('FSRS grading', () => {
  it('schedules further out for easier grades', () => {
    const s = newCardState(NOW);
    const again = grade(s, 'again', NOW);
    const easy = grade(s, 'easy', NOW);
    expect(new Date(easy.due).getTime()).toBeGreaterThan(new Date(again.due).getTime());
  });

  it('grows the interval across successful reviews', () => {
    let s = grade(newCardState(NOW), 'good', NOW);
    s = grade(s, 'good', new Date(s.due));
    const first = new Date(s.due).getTime() - NOW.getTime();
    s = grade(s, 'good', new Date(s.due));
    expect(new Date(s.due).getTime() - NOW.getTime()).toBeGreaterThan(first);
    expect(s.reps).toBe(3);
  });

  it('round-trips through JSON', () => {
    const s = grade(newCardState(NOW), 'good', NOW);
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});

describe("today's queue", () => {
  it('caps new cards per day and subtracts what was done', () => {
    const cards = Array.from({ length: 12 }, (_, i) => card(`n${i}`));
    expect(todaysQueue(cards, NOW, { reviews: 0, news: 0 })).toHaveLength(REVIEW.newPerDay);
    expect(todaysQueue(cards, NOW, { reviews: 0, news: 4 })).toHaveLength(1);
  });

  it('includes due reviews and skips cards not yet due', () => {
    const due = card('due', 't', { reps: 2, due: '2024-01-09T00:00:00.000Z' });
    const later = card('later', 't', { reps: 2, due: '2024-02-01T00:00:00.000Z' });
    const q = todaysQueue([due, later], NOW, { reviews: 0, news: 0 });
    expect(q.map((c) => c.id)).toEqual(['due']);
  });

  it('interleaves topics', () => {
    const q = interleave([card('a1', 'a'), card('a2', 'a'), card('b1', 'b'), card('b2', 'b')]);
    expect(q.map((c) => c.topic)).toEqual(['a', 'b', 'a', 'b']);
  });
});
