import { thingItemSchema, type ThingItem, type ThingKind } from '@/domain/things/contract';
import { addDays, type LocalDate } from '@/domain/time';

import { notifyChange } from './changes';
import { db } from './db';

/** Today's curated 3 Things, cached per local day (DECISIONS 020), plus done marks. */
export const thingsRepo = {
  itemsOn(date: LocalDate): ThingItem[] {
    return db()
      .all<{ item: string }>('SELECT item FROM daily_things WHERE local_date = ?', [date])
      .map((r) => thingItemSchema.safeParse(JSON.parse(r.item)))
      .filter((r) => r.success)
      .map((r) => r.data);
  },
  hasDay(date: LocalDate): boolean {
    return !!db().get('SELECT 1 FROM daily_things WHERE local_date = ?', [date]);
  },
  kindsOn(date: LocalDate): ThingKind[] {
    return db()
      .all<{ kind: ThingKind }>('SELECT kind FROM daily_things WHERE local_date = ?', [date])
      .map((r) => r.kind);
  },
  store(date: LocalDate, items: readonly ThingItem[], fetchedAt: string): void {
    db().transaction(() => {
      for (const item of items) {
        db().run('INSERT OR REPLACE INTO daily_things (local_date, kind, item, fetched_at) VALUES (?, ?, ?, ?)', [
          date,
          item.kind,
          JSON.stringify(item),
          fetchedAt,
        ]);
      }
    });
    notifyChange();
  },
  find(id: string): ThingItem | undefined {
    return db()
      .all<{ item: string }>('SELECT item FROM daily_things ORDER BY local_date DESC')
      .map((r) => JSON.parse(r.item) as ThingItem)
      .find((i) => i.id === id);
  },
  /** URLs shown in the last N days, so the curator doesn't repeat itself. */
  recentUrls(date: LocalDate, days = 14): string[] {
    return db()
      .all<{ item: string }>('SELECT item FROM daily_things WHERE local_date >= ? AND local_date < ?', [
        addDays(date, -days),
        date,
      ])
      .map((r) => (JSON.parse(r.item) as ThingItem).url);
  },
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
