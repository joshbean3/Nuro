import type { Clock, LocalDate } from '@/domain/time';
import { today } from '@/domain/time';
import type { FocusArea, Habit, HabitStage, Rep } from '@/domain/habits';

import { notifyChange } from './changes';
import { db } from './db';
import { newId } from './ids';

type HabitRow = {
  id: string;
  area: string;
  title: string;
  anchor: string | null;
  location: string | null;
  weekly_target: number;
  stage: string;
  created_on: string;
  paused_from: string | null;
  paused_until: string | null;
  archived_on: string | null;
};

function toHabit(r: HabitRow): Habit {
  return {
    id: r.id,
    area: r.area as FocusArea,
    title: r.title,
    anchor: r.anchor,
    location: r.location,
    weeklyTarget: r.weekly_target,
    stage: r.stage as HabitStage,
    createdOn: r.created_on,
    pausedFrom: r.paused_from,
    pausedUntil: r.paused_until,
    archivedOn: r.archived_on,
  };
}

export type NewHabit = Pick<Habit, 'area' | 'title' | 'weeklyTarget'> &
  Partial<Pick<Habit, 'anchor' | 'location'>>;

export const habitsRepo = {
  /** Every habit ever created, archived included (history needs them). */
  all(): Habit[] {
    return db().all<HabitRow>('SELECT * FROM habits ORDER BY sort, created_on').map(toHabit);
  },

  active(): Habit[] {
    return db()
      .all<HabitRow>('SELECT * FROM habits WHERE archived_on IS NULL ORDER BY sort, created_on')
      .map(toHabit);
  },

  get(id: string): Habit | undefined {
    const r = db().get<HabitRow>('SELECT * FROM habits WHERE id = ?', [id]);
    return r ? toHabit(r) : undefined;
  },

  create(h: NewHabit, createdOn: LocalDate): Habit {
    const id = newId();
    const sort = db().get<{ n: number }>('SELECT COUNT(*) AS n FROM habits')?.n ?? 0;
    db().run(
      `INSERT INTO habits (id, area, title, anchor, location, weekly_target, stage, created_on, sort)
       VALUES (?, ?, ?, ?, ?, ?, 'seed', ?, ?)`,
      [id, h.area, h.title, h.anchor ?? null, h.location ?? null, h.weeklyTarget, createdOn, sort],
    );
    notifyChange();
    return this.get(id)!;
  },

  update(id: string, patch: Partial<Omit<Habit, 'id' | 'createdOn'>>): void {
    const cols: Record<string, keyof Habit> = {
      area: 'area',
      title: 'title',
      anchor: 'anchor',
      location: 'location',
      weekly_target: 'weeklyTarget',
      stage: 'stage',
      paused_from: 'pausedFrom',
      paused_until: 'pausedUntil',
      archived_on: 'archivedOn',
    };
    const sets: string[] = [];
    const vals: (string | number | null)[] = [];
    for (const [col, key] of Object.entries(cols)) {
      if (key in patch) {
        sets.push(`${col} = ?`);
        vals.push((patch as Record<string, string | number | null>)[key] ?? null);
      }
    }
    if (!sets.length) return;
    db().run(`UPDATE habits SET ${sets.join(', ')} WHERE id = ?`, [...vals, id]);
    notifyChange();
  },
};

type LogRow = { habit_id: string; local_date: string; hard: number };

export const logsRepo = {
  all(): Rep[] {
    return db()
      .all<LogRow>('SELECT habit_id, local_date, hard FROM habit_logs ORDER BY local_date')
      .map((r) => ({ habitId: r.habit_id, date: r.local_date, hard: r.hard === 1 }));
  },

  isLogged(habitId: string, date: LocalDate): boolean {
    return !!db().get('SELECT 1 FROM habit_logs WHERE habit_id = ? AND local_date = ?', [habitId, date]);
  },

  /** Log a rep for today in the user's current time zone. Idempotent per habit per day. */
  log(habitId: string, clock: Clock, opts: { hard?: boolean } = {}): void {
    db().run(
      `INSERT OR IGNORE INTO habit_logs (id, habit_id, local_date, tz, logged_at, hard)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [newId(), habitId, today(clock), clock.timeZone(), clock.now().toISOString(), opts.hard ? 1 : 0],
    );
    notifyChange();
  },

  /** Dev and import only: insert a rep on a specific local date. */
  insertAt(habitId: string, date: LocalDate, tz: string, hard = false): void {
    db().run(
      `INSERT OR IGNORE INTO habit_logs (id, habit_id, local_date, tz, logged_at, hard)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [newId(), habitId, date, tz, `${date}T12:00:00.000Z`, hard ? 1 : 0],
    );
    notifyChange();
  },

  unlog(habitId: string, date: LocalDate): void {
    db().run('DELETE FROM habit_logs WHERE habit_id = ? AND local_date = ?', [habitId, date]);
    notifyChange();
  },
};
