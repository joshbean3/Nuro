import raw from '../../data/content/three-things.json';

import { grade, newCardState, type CardState, type ReviewCard, type ReviewGrade } from '@/domain/review';
import type { Thing } from '@/domain/things';
import type { Clock, LocalDate } from '@/domain/time';
import { today } from '@/domain/time';

import { notifyChange } from './changes';
import { db } from './db';
import { newId } from './ids';

export const contentBatch = raw as { batch: string; items: Thing[] };

export const thingsRepo = {
  doneOn(date: LocalDate): string[] {
    return db()
      .all<{ item_id: string }>('SELECT item_id FROM things_done WHERE local_date = ?', [date])
      .map((r) => r.item_id);
  },
  markDone(itemId: string, date: LocalDate): void {
    db().run('INSERT OR IGNORE INTO things_done (local_date, item_id) VALUES (?, ?)', [date, itemId]);
    notifyChange();
  },
};

type CardRow = { id: string; prompt: string; answer: string; topic: string; created_at: string; state: string };

const toCard = (r: CardRow): ReviewCard => ({
  id: r.id,
  prompt: r.prompt,
  answer: r.answer,
  topic: r.topic,
  createdAt: r.created_at,
  state: JSON.parse(r.state) as CardState,
});

export const savedRepo = {
  all(): { id: string; itemId: string; title: string; why: string; createdOn: string }[] {
    return db()
      .all<{ id: string; item_id: string; title: string; why: string; created_on: string }>(
        'SELECT * FROM saved_items ORDER BY created_on DESC, id DESC',
      )
      .map((r) => ({ id: r.id, itemId: r.item_id, title: r.title, why: r.why, createdOn: r.created_on }));
  },
  firstSaveOn(): LocalDate | null {
    return db().get<{ d: string | null }>('SELECT MIN(created_on) AS d FROM saved_items')?.d ?? null;
  },
  isSaved(itemId: string): boolean {
    return !!db().get('SELECT 1 FROM saved_items WHERE item_id = ?', [itemId]);
  },
  /** Save with a one-sentence "why". The why becomes a review card in the user's own words. */
  save(thing: Pick<Thing, 'id' | 'title' | 'topics'>, why: string, clock: Clock): void {
    const now = clock.now();
    const date = today(clock);
    db().transaction(() => {
      db().run('INSERT INTO saved_items (id, item_id, title, why, created_on) VALUES (?, ?, ?, ?, ?)', [
        newId(),
        thing.id,
        thing.title,
        why.trim(),
        date,
      ]);
      const state = newCardState(now);
      db().run(
        `INSERT INTO cards (id, source, source_id, prompt, answer, topic, created_at, state, due)
         VALUES (?, 'saved', ?, ?, ?, ?, ?, ?, ?)`,
        [
          newId(),
          thing.id,
          `Why did you save "${thing.title}"?`,
          why.trim(),
          thing.topics[0] ?? 'general',
          now.toISOString(),
          JSON.stringify(state),
          state.due,
        ],
      );
    });
    notifyChange();
  },
};

export const cardsRepo = {
  all(): ReviewCard[] {
    return db().all<CardRow>('SELECT * FROM cards ORDER BY created_at').map(toCard);
  },
  count(): number {
    return db().get<{ n: number }>('SELECT COUNT(*) AS n FROM cards')?.n ?? 0;
  },
  doneToday(date: LocalDate): { reviews: number; news: number } {
    const r = db().get<{ news: number; reviews: number }>(
      `SELECT COALESCE(SUM(was_new), 0) AS news, COALESCE(SUM(1 - was_new), 0) AS reviews
       FROM review_logs WHERE local_date = ?`,
      [date],
    );
    return { news: r?.news ?? 0, reviews: r?.reviews ?? 0 };
  },
  grade(card: ReviewCard, g: ReviewGrade, clock: Clock): void {
    const now = clock.now();
    const next = grade(card.state, g, now);
    db().transaction(() => {
      db().run('UPDATE cards SET state = ?, due = ? WHERE id = ?', [JSON.stringify(next), next.due, card.id]);
      db().run(
        'INSERT INTO review_logs (id, card_id, grade, was_new, reviewed_at, local_date) VALUES (?, ?, ?, ?, ?, ?)',
        [newId(), card.id, g, card.state.reps === 0 ? 1 : 0, now.toISOString(), today(clock)],
      );
    });
    notifyChange();
  },
};
