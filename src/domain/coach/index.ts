import { repDays, type Habit, type Rep } from '../habits';
import { addDays, daysBetween, type LocalDate } from '../time';

/**
 * Rules-based coach (FRAMEWORK §6a, §8a). It proposes; the user approves.
 * Thresholds below are design choices to A/B test, not published cutoffs.
 */
export const COACH = {
  stepUpCompletion: 0.8,
  holdCompletion: 0.5,
  stepUpSrbai: 4,
  graduateSrbai: 5.5,
  graduateChecks: 3,
  graduateMinDays: 56,
  srbaiEveryDays: 14,
  maxTarget: 6,
  minTarget: 1,
  rescueQuietDays: 5,
  formCheckEveryDays: 7,
} as const;

/** Self-Report Behavioural Automaticity Index, 4 items, 1 to 7 [HB03]. */
export const SRBAI_ITEMS = [
  'is something I do automatically.',
  'is something I do without having to consciously remember.',
  'is something I do without thinking.',
  'is something I start doing before I realize I am doing it.',
] as const;

export interface SrbaiCheck {
  habitId: string;
  date: LocalDate;
  mean: number;
}

export type ProposalKind = 'stepUp' | 'shrink' | 'graduate';

export interface Proposal {
  habitId: string;
  kind: ProposalKind;
  change: { weeklyTarget?: number; stage?: Habit['stage'] };
  /** Copy template key; the UI fills it in. */
  reason: 'readyForMore' | 'tooEasy' | 'makeItSmaller' | 'feelsAutomatic';
  studyIds: string[];
}

export function srbaiMean(items: readonly number[]): number {
  return Math.round((items.reduce((a, b) => a + b, 0) / items.length) * 100) / 100;
}

export function srbaiDue(h: Habit, checks: readonly SrbaiCheck[], today: LocalDate): boolean {
  if (h.archivedOn || daysBetween(h.createdOn, today) < COACH.srbaiEveryDays) return false;
  const last = checks
    .filter((c) => c.habitId === h.id)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  return !last || daysBetween(last.date, today) >= COACH.srbaiEveryDays;
}

/** Share of the target met over the last 14 days (two weekly targets). */
export function completion14(h: Habit, reps: readonly Rep[], today: LocalDate): number {
  const from = addDays(today, -13);
  const days = Math.min(14, daysBetween(h.createdOn, today) + 1);
  const expected = (h.weeklyTarget * days) / 7;
  return expected > 0 ? Math.min(1, repDays(h.id, reps, from, today) / expected) : 0;
}

export function proposalFor(
  h: Habit,
  reps: readonly Rep[],
  checks: readonly SrbaiCheck[],
  today: LocalDate,
  difficultyAvg: number | null,
): Proposal | null {
  const mine = checks
    .filter((c) => c.habitId === h.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const lastN = mine.slice(-COACH.graduateChecks);
  if (
    h.stage !== 'automatic' &&
    lastN.length === COACH.graduateChecks &&
    lastN.every((c) => c.mean >= COACH.graduateSrbai) &&
    daysBetween(h.createdOn, today) >= COACH.graduateMinDays
  ) {
    return {
      habitId: h.id,
      kind: 'graduate',
      change: { stage: 'automatic' },
      reason: 'feelsAutomatic',
      studyIds: ['HB03'],
    };
  }

  if (daysBetween(h.createdOn, today) < 13) return null; // two weeks of data first
  const rate = completion14(h, reps, today);
  const srbai = mine.at(-1)?.mean ?? null;
  const canRaise = h.weeklyTarget < COACH.maxTarget;

  if (rate >= COACH.stepUpCompletion && srbai !== null && srbai >= COACH.stepUpSrbai && canRaise) {
    return {
      habitId: h.id,
      kind: 'stepUp',
      change: { weeklyTarget: h.weeklyTarget + 1 },
      reason: 'readyForMore',
      studyIds: ['NP13'],
    };
  }
  if (rate >= COACH.holdCompletion && difficultyAvg !== null && difficultyAvg <= 2 && canRaise) {
    return {
      habitId: h.id,
      kind: 'stepUp',
      change: { weeklyTarget: h.weeklyTarget + 1 },
      reason: 'tooEasy',
      studyIds: ['NP13'],
    };
  }
  if (rate < COACH.holdCompletion && h.weeklyTarget > COACH.minTarget) {
    return {
      habitId: h.id,
      kind: 'shrink',
      change: { weeklyTarget: h.weeklyTarget - 1 },
      reason: 'makeItSmaller',
      studyIds: ['HB09'],
    };
  }
  return null; // hold: ask what got in the way, change nothing
}

export function formCheckDue(
  lastCheck: LocalDate | null,
  today: LocalDate,
  available: boolean,
): boolean {
  if (!available) return false;
  return !lastCheck || daysBetween(lastCheck, today) >= COACH.formCheckEveryDays;
}

/** A habit is quiet when it has gone 5+ days without a rep. Rescue, never reset [HB11]. */
export function needsRescue(
  h: Habit,
  reps: readonly Rep[],
  today: LocalDate,
  dismissedUntil: LocalDate | null,
): boolean {
  if (h.archivedOn) return false;
  if (h.pausedUntil && h.pausedUntil >= today) return false;
  if (dismissedUntil && dismissedUntil >= today) return false;
  if (daysBetween(h.createdOn, today) < COACH.rescueQuietDays) return false;
  const last = reps
    .filter((r) => r.habitId === h.id && r.date <= today)
    .reduce<LocalDate | null>((m, r) => (m === null || r.date > m ? r.date : m), null);
  const since = last ?? h.createdOn;
  return daysBetween(since, today) >= COACH.rescueQuietDays;
}

/** The return rep: logged today after a quiet stretch. Rewarded with "Back at it". */
export function isBackAtIt(habitId: string, reps: readonly Rep[], today: LocalDate): boolean {
  const dates = [...new Set(reps.filter((r) => r.habitId === habitId).map((r) => r.date))].sort();
  const i = dates.indexOf(today);
  if (i <= 0) return false;
  return daysBetween(dates[i - 1]!, today) >= COACH.rescueQuietDays;
}
