import type { FocusArea } from '../habits';
import { weekStart, type LocalDate } from '../time';

/** 1 Hard Thing (FRAMEWORK §7): chosen, effortful, achievable. Default 3 times a week. */
export type HardTheme =
  | 'stillness'
  | 'longRead'
  | 'writeItOut'
  | 'learnRep'
  | 'hardQuestion'
  | 'offline'
  | 'physicalEdge';

export interface ThemeSpec {
  theme: HardTheme;
  /** Minutes for timed themes; null = do it, then mark done. */
  minutes: number | null;
  /** Branch on the practice map that this rep grows (counted 2x). */
  area: FocusArea;
  studyIds: string[];
}

export const THEMES: ThemeSpec[] = [
  { theme: 'stillness', minutes: 10, area: 'stillness', studyIds: ['HT07'] },
  { theme: 'longRead', minutes: 30, area: 'read', studyIds: [] },
  { theme: 'writeItOut', minutes: 15, area: 'write', studyIds: ['FA09'] },
  { theme: 'learnRep', minutes: 20, area: 'learn', studyIds: ['NP10'] },
  { theme: 'hardQuestion', minutes: null, area: 'connect', studyIds: [] },
  { theme: 'offline', minutes: 120, area: 'stillness', studyIds: ['DG02'] },
  { theme: 'physicalEdge', minutes: null, area: 'move', studyIds: [] },
];

export const DEFAULT_PER_WEEK = 3;

export function themeSpec(t: HardTheme): ThemeSpec {
  return THEMES.find((s) => s.theme === t)!;
}

/** Show the Hard Thing today if this week's count is under the target and today isn't done. */
export function hardThingDueToday(
  doneDates: readonly LocalDate[],
  perWeek: number,
  today: LocalDate,
): boolean {
  if (doneDates.includes(today)) return false;
  const ws = weekStart(today);
  const thisWeek = new Set(doneDates.filter((d) => d >= ws && d <= today)).size;
  return thisWeek < perWeek;
}

/** Seconds left on a timer from its start instant. Survives backgrounding: no tick counting. */
export function secondsLeft(
  startedAt: number,
  totalSeconds: number,
  now: number,
  pausedMs = 0,
): number {
  return Math.max(0, Math.ceil(totalSeconds - (now - startedAt - pausedMs) / 1000));
}
