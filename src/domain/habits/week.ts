import {
  addDays,
  daysBetween,
  maxDate,
  minDate,
  weekEnd,
  weekStart,
  type LocalDate,
} from '../time';

import type { Habit, Rep } from './types';

export interface HabitWeek {
  habitId: string;
  /** Reps needed this week after pro-rating for creation, pauses and archiving. 0 = not counted. */
  target: number;
  done: number;
  met: boolean;
  /** Met because of the weekly auto-repair ("Covered: rest day"). */
  repaired: boolean;
}

export interface WeekResult {
  weekStart: LocalDate;
  habits: HabitWeek[];
  /** Habits with a non-zero target this week. */
  eligible: number;
  onTarget: boolean;
  repairedHabitId: string | null;
}

/** Days in [from, to] the habit is active: created, not archived, not paused. */
function activeDays(h: Habit, from: LocalDate, to: LocalDate): number {
  const start = maxDate(from, h.createdOn);
  const end = h.archivedOn ? minDate(to, addDays(h.archivedOn, -1)) : to;
  if (start > end) return 0;
  let days = daysBetween(start, end) + 1;
  if (h.pausedFrom && h.pausedUntil) {
    const ps = maxDate(start, h.pausedFrom);
    const pe = minDate(end, h.pausedUntil);
    if (ps <= pe) days -= daysBetween(ps, pe) + 1;
  }
  return Math.max(0, days);
}

/** Weekly target, pro-rated so a habit created mid-week is never asked for more days than remain. */
export function effectiveTarget(h: Habit, ws: LocalDate): number {
  return Math.min(h.weeklyTarget, activeDays(h, ws, addDays(ws, 6)));
}

/** Distinct days with a rep for this habit within [from, to]. */
export function repDays(
  habitId: string,
  reps: readonly Rep[],
  from: LocalDate,
  to: LocalDate,
): number {
  const days = new Set<string>();
  for (const r of reps)
    if (r.habitId === habitId && r.date >= from && r.date <= to) days.add(r.date);
  return days.size;
}

/**
 * Evaluate one week (FRAMEWORK §6b).
 * - On target: targets met on at least 2 habits, or every habit if fewer than 2 are eligible.
 * - Auto-repair: once per week, one habit that ended exactly one rep short counts as met.
 *   Repair only applies once the week is over (`complete`), so it never pre-empts a rep.
 */
export function evaluateWeek(
  habits: readonly Habit[],
  reps: readonly Rep[],
  ws: LocalDate,
  complete: boolean,
): WeekResult {
  const we = addDays(ws, 6);
  const rows: HabitWeek[] = habits.map((h) => {
    const target = effectiveTarget(h, ws);
    const done = repDays(h.id, reps, ws, we);
    return { habitId: h.id, target, done, met: target > 0 && done >= target, repaired: false };
  });

  let repairedHabitId: string | null = null;
  const eligibleRows = rows.filter((r) => r.target > 0);
  const required = Math.min(2, eligibleRows.length);
  const metCount = () => eligibleRows.filter((r) => r.met).length;

  if (complete && metCount() < required) {
    const candidate = eligibleRows.find((r) => !r.met && r.done === r.target - 1);
    if (candidate) {
      candidate.met = true;
      candidate.repaired = true;
      repairedHabitId = candidate.habitId;
    }
  }

  return {
    weekStart: ws,
    habits: rows,
    eligible: eligibleRows.length,
    onTarget: eligibleRows.length > 0 && metCount() >= required,
    repairedHabitId,
  };
}

/** Earn back: after a missed week, 3 reps in the first 72 hours (Mon-Wed) of the next week restore it. */
export const EARN_BACK_REPS = 3;
export const EARN_BACK_DAYS = 3;

export function earnedBack(reps: readonly Rep[], missedWeekStart: LocalDate): boolean {
  const from = addDays(missedWeekStart, 7);
  const to = addDays(from, EARN_BACK_DAYS - 1);
  return reps.filter((r) => r.date >= from && r.date <= to).length >= EARN_BACK_REPS;
}

export interface RunSummary {
  /** Consecutive weeks on target, including earned-back weeks and the current week once met. */
  weeksOnTarget: number;
  lifetimeReps: number;
  current: WeekResult;
  /** Last week was missed and can still be earned back this week. */
  earnBackOpen: { repsNeeded: number; until: LocalDate } | null;
}

/** Never shows zero as a loss: callers hide weeksOnTarget when it is 0 and show lifetimeReps. */
export function summarize(
  habits: readonly Habit[],
  reps: readonly Rep[],
  todayDate: LocalDate,
): RunSummary {
  const thisWeek = weekStart(todayDate);
  const current = evaluateWeek(habits, reps, thisWeek, false);
  const earliest = habits.reduce<LocalDate | null>(
    (min, h) => (min === null || h.createdOn < min ? h.createdOn : min),
    null,
  );

  let run = current.onTarget ? 1 : 0;
  let earnBackOpen: RunSummary['earnBackOpen'] = null;

  if (earliest) {
    let ws = addDays(thisWeek, -7);
    const stop = weekStart(earliest);
    let first = true;
    while (ws >= stop) {
      const res = evaluateWeek(habits, reps, ws, true);
      if (res.eligible === 0) {
        ws = addDays(ws, -7);
        first = false;
        continue;
      }
      if (res.onTarget || earnedBack(reps, ws)) {
        run += 1;
      } else {
        if (first) {
          const deadline = addDays(thisWeek, EARN_BACK_DAYS - 1);
          const have = reps.filter((r) => r.date >= thisWeek && r.date <= deadline).length;
          if (todayDate <= deadline) {
            earnBackOpen = { repsNeeded: EARN_BACK_REPS - have, until: deadline };
          }
        }
        break;
      }
      first = false;
      ws = addDays(ws, -7);
    }
  }

  return {
    weeksOnTarget: run,
    lifetimeReps: new Set(reps.map((r) => `${r.habitId}|${r.date}`)).size,
    current,
    earnBackOpen,
  };
}

/** Week number since the plan started (week 1 = the week the first habit was created). */
export function planWeekNumber(habits: readonly Habit[], todayDate: LocalDate): number {
  if (habits.length === 0) return 1;
  const earliest = habits.reduce(
    (m, h) => (h.createdOn < m ? h.createdOn : m),
    habits[0]!.createdOn,
  );
  return Math.floor(daysBetween(weekStart(earliest), weekStart(todayDate)) / 7) + 1;
}

export { weekEnd };
