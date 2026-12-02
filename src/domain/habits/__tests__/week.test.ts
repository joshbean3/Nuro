import { addDays } from '../../time';
import type { Habit, Rep } from '../types';
import { earnedBack, effectiveTarget, evaluateWeek, planWeekNumber, summarize } from '../week';

const MON = '2024-01-01';

function habit(id: string, over: Partial<Habit> = {}): Habit {
  return {
    id,
    area: 'read',
    title: id,
    anchor: null,
    location: null,
    weeklyTarget: 4,
    stage: 'seed',
    createdOn: '2023-12-01',
    pausedFrom: null,
    pausedUntil: null,
    archivedOn: null,
    ...over,
  };
}

/** Reps for a habit on given day offsets from a week start. */
function reps(habitId: string, ws: string, days: number[]): Rep[] {
  return days.map((d) => ({ habitId, date: addDays(ws, d) }));
}

describe('effective weekly target', () => {
  it('is the weekly target for a full week', () => {
    expect(effectiveTarget(habit('a'), MON)).toBe(4);
  });

  it('is pro-rated when the habit starts mid-week', () => {
    expect(effectiveTarget(habit('a', { createdOn: '2024-01-05' }), MON)).toBe(3); // Fri-Sun
    expect(effectiveTarget(habit('a', { createdOn: '2024-01-07' }), MON)).toBe(1);
  });

  it('is 0 before the habit exists or after it is archived', () => {
    expect(effectiveTarget(habit('a', { createdOn: '2024-01-08' }), MON)).toBe(0);
    expect(effectiveTarget(habit('a', { archivedOn: '2024-01-01' }), MON)).toBe(0);
  });

  it('removes paused days, and only those days', () => {
    const paused = habit('a', { pausedFrom: '2024-01-01', pausedUntil: '2024-01-04' });
    expect(effectiveTarget(paused, MON)).toBe(3); // Fri-Sun active
    expect(effectiveTarget(paused, '2023-12-25')).toBe(4); // the week before is untouched
    expect(effectiveTarget(paused, '2024-01-08')).toBe(4); // the week after is untouched
    const fullPause = habit('a', { pausedFrom: '2023-12-31', pausedUntil: '2024-01-08' });
    expect(effectiveTarget(fullPause, MON)).toBe(0);
  });
});

describe('evaluating a week', () => {
  it('counts one rep per habit per day', () => {
    const r = [...reps('a', MON, [0, 0, 1])];
    expect(evaluateWeek([habit('a')], r, MON, false).habits[0]!.done).toBe(2);
  });

  it('is on target when 2 habits meet their target', () => {
    const hs = [habit('a'), habit('b'), habit('c')];
    const r = [...reps('a', MON, [0, 1, 2, 3]), ...reps('b', MON, [0, 1, 2, 3])];
    expect(evaluateWeek(hs, r, MON, true).onTarget).toBe(true);
  });

  it('with one habit, that habit must meet its target', () => {
    expect(evaluateWeek([habit('a')], reps('a', MON, [0, 1, 2, 3]), MON, true).onTarget).toBe(true);
    expect(evaluateWeek([habit('a')], reps('a', MON, [0, 1]), MON, true).onTarget).toBe(false);
  });

  it('auto-repairs one habit that is exactly one rep short, once', () => {
    const hs = [habit('a'), habit('b'), habit('c')];
    const r = [
      ...reps('a', MON, [0, 1, 2, 3]),
      ...reps('b', MON, [0, 1, 2]),
      ...reps('c', MON, [0, 1, 2]),
    ];
    const res = evaluateWeek(hs, r, MON, true);
    expect(res.onTarget).toBe(true);
    expect(res.repairedHabitId).toBe('b');
    expect(res.habits.filter((h) => h.repaired)).toHaveLength(1);
  });

  it('does not repair a habit two reps short', () => {
    const hs = [habit('a'), habit('b')];
    const r = [...reps('a', MON, [0, 1, 2, 3]), ...reps('b', MON, [0, 1])];
    expect(evaluateWeek(hs, r, MON, true).onTarget).toBe(false);
  });

  it('does not repair while the week is still running', () => {
    const hs = [habit('a'), habit('b')];
    const r = [...reps('a', MON, [0, 1, 2, 3]), ...reps('b', MON, [0, 1, 2])];
    expect(evaluateWeek(hs, r, MON, false).repairedHabitId).toBeNull();
  });

  it('does not use the repair when the week is already on target', () => {
    const hs = [habit('a'), habit('b'), habit('c')];
    const r = [
      ...reps('a', MON, [0, 1, 2, 3]),
      ...reps('b', MON, [0, 1, 2, 3]),
      ...reps('c', MON, [0, 1, 2]),
    ];
    expect(evaluateWeek(hs, r, MON, true).repairedHabitId).toBeNull();
  });

  it('a week with no active habits is not eligible and not on target', () => {
    const res = evaluateWeek([habit('a', { createdOn: '2024-02-01' })], [], MON, true);
    expect(res.eligible).toBe(0);
    expect(res.onTarget).toBe(false);
  });
});

describe('earn back', () => {
  it('restores a missed week with 3 reps in the next Monday to Wednesday', () => {
    expect(earnedBack(reps('a', '2024-01-08', [0, 1, 2]), MON)).toBe(true);
    expect(earnedBack(reps('a', '2024-01-08', [0, 1, 3]), MON)).toBe(false); // Thursday is too late
  });
});

describe('summary', () => {
  const hs = [habit('a', { createdOn: MON })];
  const full = (ws: string) => reps('a', ws, [0, 1, 2, 3]);

  it('counts consecutive weeks on target, including the current week once met', () => {
    const r = [...full(MON), ...full('2024-01-08'), ...full('2024-01-15')];
    expect(summarize(hs, r, '2024-01-18').weeksOnTarget).toBe(3);
    expect(summarize(hs, r.slice(0, 8), '2024-01-16').weeksOnTarget).toBe(2); // week 3 not met yet
  });

  it('a missed week ends the run, unless it was earned back', () => {
    // Week 3 reps start Thursday, after the Mon-Wed earn-back window.
    const r = [
      ...full(MON),
      ...reps('a', '2024-01-08', [0]),
      ...reps('a', '2024-01-15', [3, 4, 5, 6]),
    ];
    expect(summarize(hs, r, '2024-01-21').weeksOnTarget).toBe(1);
    const withEarnBack = [
      ...full(MON),
      ...reps('a', '2024-01-08', [0]),
      ...reps('a', '2024-01-15', [0, 1, 2, 3]),
    ];
    expect(summarize(hs, withEarnBack, '2024-01-18').weeksOnTarget).toBe(3);
  });

  it('offers earn back early in the week after a miss', () => {
    const r = [...reps('a', MON, [0])];
    const s = summarize(hs, r, '2024-01-09');
    expect(s.earnBackOpen).toEqual({ repsNeeded: 3, until: '2024-01-10' });
    expect(summarize(hs, r, '2024-01-11').earnBackOpen).toBeNull();
  });

  it('skips weeks where every habit was paused', () => {
    const paused = [
      habit('a', { createdOn: MON, pausedFrom: '2024-01-08', pausedUntil: '2024-01-14' }),
    ];
    const r = [...full(MON), ...full('2024-01-15')];
    expect(summarize(paused, r, '2024-01-18').weeksOnTarget).toBe(2);
  });

  it('lifetime reps count each habit-day once and only go up', () => {
    const r = [...reps('a', MON, [0, 0, 1])];
    expect(summarize(hs, r, '2024-01-02').lifetimeReps).toBe(2);
  });

  it('numbers plan weeks from the first habit', () => {
    expect(planWeekNumber(hs, '2024-01-03')).toBe(1);
    expect(planWeekNumber(hs, '2024-01-15')).toBe(3);
  });
});
