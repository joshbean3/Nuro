/**
 * Calendar math on local dates. All date logic in the app goes through here (DECISIONS 006).
 * A LocalDate is "YYYY-MM-DD" in the user's time zone at the moment of the event.
 * Arithmetic uses UTC midnight so DST can never add or drop a day.
 */
export type LocalDate = string;

export interface Clock {
  now(): Date;
  timeZone(): string;
}

export const systemClock: Clock = {
  now: () => new Date(),
  timeZone: () => Intl.DateTimeFormat().resolvedOptions().timeZone,
};

/** A fixed clock for tests and dev time travel. */
export function fixedClock(iso: string, timeZone = 'UTC'): Clock {
  return { now: () => new Date(iso), timeZone: () => timeZone };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isLocalDate(s: string): s is LocalDate {
  return DATE_RE.test(s);
}

export function localDateOf(instant: Date, timeZone: string): LocalDate {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function today(clock: Clock): LocalDate {
  return localDateOf(clock.now(), clock.timeZone());
}

function toUtc(d: LocalDate): number {
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, day);
}

function fromUtc(ms: number): LocalDate {
  return new Date(ms).toISOString().slice(0, 10);
}

const DAY = 86_400_000;

export function addDays(d: LocalDate, n: number): LocalDate {
  return fromUtc(toUtc(d) + n * DAY);
}

/** Whole days from a to b (b - a). */
export function daysBetween(a: LocalDate, b: LocalDate): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY);
}

/** 0 = Monday ... 6 = Sunday. */
export function dayOfWeek(d: LocalDate): number {
  return (new Date(toUtc(d)).getUTCDay() + 6) % 7;
}

/** Monday of the week containing d. Weeks run Monday to Sunday. */
export function weekStart(d: LocalDate): LocalDate {
  return addDays(d, -dayOfWeek(d));
}

export function weekEnd(d: LocalDate): LocalDate {
  return addDays(weekStart(d), 6);
}

export function weekDates(start: LocalDate): LocalDate[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function minDate(a: LocalDate, b: LocalDate): LocalDate {
  return a < b ? a : b;
}

export function maxDate(a: LocalDate, b: LocalDate): LocalDate {
  return a > b ? a : b;
}

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function weekdayName(d: LocalDate): string {
  return WEEKDAYS[dayOfWeek(d)]!;
}
