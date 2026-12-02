import { srbaiMean, type Proposal, type SrbaiCheck } from '@/domain/coach';
import type { LocalDate } from '@/domain/time';

import { notifyChange } from './changes';
import { db } from './db';
import { habitsRepo } from './habits';
import { newId } from './ids';

export const coachRepo = {
  srbaiChecks(): SrbaiCheck[] {
    return db()
      .all<{ habit_id: string; local_date: string; mean: number }>(
        'SELECT habit_id, local_date, mean FROM srbai_checks ORDER BY local_date',
      )
      .map((r) => ({ habitId: r.habit_id, date: r.local_date, mean: r.mean }));
  },

  recordSrbai(habitId: string, items: [number, number, number, number], date: LocalDate): void {
    db().run('INSERT INTO srbai_checks (id, habit_id, local_date, a1, a2, a3, a4, mean) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      newId(),
      habitId,
      date,
      ...items,
      srbaiMean(items),
    ]);
    const h = habitsRepo.get(habitId);
    if (h?.stage === 'seed') habitsRepo.update(habitId, { stage: 'building' });
    notifyChange();
  },

  lastCheckDate(): LocalDate | null {
    return db().get<{ d: string | null }>('SELECT MAX(local_date) AS d FROM coach_checks')?.d ?? null;
  },

  /** Save a completed form check and its proposals with the user's decision on each. */
  completeCheck(
    date: LocalDate,
    answers: Record<string, string>,
    decided: { proposal: Proposal; status: 'approved' | 'declined' }[],
  ): void {
    const checkId = newId();
    db().transaction(() => {
      db().run('INSERT INTO coach_checks (id, local_date, answers) VALUES (?, ?, ?)', [checkId, date, JSON.stringify(answers)]);
      for (const { proposal: p, status } of decided) {
        db().run(
          `INSERT INTO proposals (id, check_id, habit_id, kind, change_json, reason, study_ids, status, decided_on)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [newId(), checkId, p.habitId, p.kind, JSON.stringify(p.change), p.reason, JSON.stringify(p.studyIds), status, date],
        );
        if (status === 'approved') habitsRepo.update(p.habitId, p.change);
      }
    });
    notifyChange();
  },

  dismissals(): Map<string, LocalDate> {
    return new Map(
      db()
        .all<{ habit_id: string; until: string }>('SELECT habit_id, until FROM rescue_dismissals')
        .map((r) => [r.habit_id, r.until]),
    );
  },

  dismissRescue(habitId: string, until: LocalDate): void {
    db().run('INSERT OR REPLACE INTO rescue_dismissals (habit_id, until) VALUES (?, ?)', [habitId, until]);
    notifyChange();
  },

  avgDifficulty(habitId: string, since: LocalDate): number | null {
    return (
      db().get<{ a: number | null }>(
        'SELECT AVG(difficulty) AS a FROM habit_logs WHERE habit_id = ? AND local_date >= ? AND difficulty IS NOT NULL',
        [habitId, since],
      )?.a ?? null
    );
  },
};
