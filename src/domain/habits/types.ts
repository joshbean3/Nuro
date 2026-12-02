import type { LocalDate } from '../time';

export const FOCUS_AREAS = [
  'move',
  'learn',
  'write',
  'read',
  'sleep',
  'stillness',
  'connect',
] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

export type HabitStage = 'seed' | 'building' | 'automatic';

export interface Habit {
  id: string;
  area: FocusArea;
  /** The concrete practice, e.g. "10 pages, on paper". */
  title: string;
  anchor: string | null;
  location: string | null;
  /** Reps per Monday-Sunday week (FRAMEWORK §6a, default 4). */
  weeklyTarget: number;
  stage: HabitStage;
  createdOn: LocalDate;
  /** A pause covers [pausedFrom, pausedUntil], both inclusive. Both null when not paused. */
  pausedFrom: LocalDate | null;
  pausedUntil: LocalDate | null;
  archivedOn: LocalDate | null;
}

/** One logged rep. At most one per habit per local date counts. */
export interface Rep {
  habitId: string;
  date: LocalDate;
  /** Hard Thing reps count double on the practice map. */
  hard?: boolean;
}

export const DEFAULT_WEEKLY_TARGET = 4;
export const MAX_WEEKLY_TARGET = 7;
export const MAX_BUILDING_HABITS = 3;
