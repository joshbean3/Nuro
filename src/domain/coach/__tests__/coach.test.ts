import type { Habit, Rep } from '../../habits';
import { addDays } from '../../time';
import {
  completion14,
  formCheckDue,
  isBackAtIt,
  needsRescue,
  proposalFor,
  srbaiDue,
  srbaiMean,
  type SrbaiCheck,
} from '..';

const T = '2024-03-01';
const habit = (over: Partial<Habit> = {}): Habit => ({
  id: 'h',
  area: 'read',
  title: 'Read',
  anchor: null,
  location: null,
  weeklyTarget: 4,
  stage: 'building',
  createdOn: '2024-01-01',
  pausedFrom: null,
  pausedUntil: null,
  archivedOn: null,
  ...over,
});
const reps = (days: number[]): Rep[] => days.map((d) => ({ habitId: 'h', date: addDays(T, -d) }));
const check = (date: string, mean: number): SrbaiCheck => ({ habitId: 'h', date, mean });

describe('SRBAI', () => {
  it('averages four items', () => expect(srbaiMean([4, 5, 6, 5])).toBe(5));

  it('is due every 14 days, starting 14 days after creation', () => {
    expect(srbaiDue(habit({ createdOn: addDays(T, -10) }), [], T)).toBe(false);
    expect(srbaiDue(habit(), [], T)).toBe(true);
    expect(srbaiDue(habit(), [check(addDays(T, -3), 4)], T)).toBe(false);
    expect(srbaiDue(habit(), [check(addDays(T, -14), 4)], T)).toBe(true);
  });
});

describe('ramp proposals', () => {
  const full = reps([0, 1, 2, 4, 6, 7, 8, 10]); // 8 of ~8 expected
  it('steps up at >=80% completion with SRBAI >= 4', () => {
    expect(completion14(habit(), full, T)).toBe(1);
    expect(proposalFor(habit(), full, [check(addDays(T, -2), 4.5)], T, null)).toMatchObject({
      kind: 'stepUp',
      change: { weeklyTarget: 5 },
      studyIds: ['NP13'],
    });
  });

  it('holds when automaticity is still low', () => {
    expect(proposalFor(habit(), full, [check(addDays(T, -2), 3)], T, null)).toBeNull();
  });

  it('steps up when it has felt too easy, even with low SRBAI', () => {
    expect(
      proposalFor(habit(), reps([0, 2, 4, 6, 8]), [check(addDays(T, -2), 2)], T, 1.5)?.reason,
    ).toBe('tooEasy');
  });

  it('proposes shrinking below 50% completion', () => {
    expect(proposalFor(habit(), reps([0, 9]), [], T, null)).toMatchObject({
      kind: 'shrink',
      change: { weeklyTarget: 3 },
    });
  });

  it('waits for two weeks of data', () => {
    expect(proposalFor(habit({ createdOn: addDays(T, -5) }), [], [], T, null)).toBeNull();
  });

  it('never raises past the cap', () => {
    expect(
      proposalFor(habit({ weeklyTarget: 6 }), reps([...Array(14).keys()]), [check(T, 6)], T, null),
    ).toBeNull();
  });

  it('graduates after 3 checks >= 5.5 and 8 weeks', () => {
    const checks = [check('2024-02-01', 5.6), check('2024-02-15', 6), check('2024-02-29', 5.75)];
    expect(proposalFor(habit(), full, checks, T, null)).toMatchObject({
      kind: 'graduate',
      change: { stage: 'automatic' },
    });
  });
});

describe('form check and rescue', () => {
  it('form check is weekly once the coach has arrived', () => {
    expect(formCheckDue(null, T, false)).toBe(false);
    expect(formCheckDue(null, T, true)).toBe(true);
    expect(formCheckDue(addDays(T, -6), T, true)).toBe(false);
    expect(formCheckDue(addDays(T, -7), T, true)).toBe(true);
  });

  it('offers rescue after 5 quiet days, not while paused or dismissed', () => {
    expect(needsRescue(habit(), reps([5]), T, null)).toBe(true);
    expect(needsRescue(habit(), reps([4]), T, null)).toBe(false);
    expect(needsRescue(habit({ pausedFrom: T, pausedUntil: addDays(T, 3) }), [], T, null)).toBe(
      false,
    );
    expect(needsRescue(habit(), [], T, addDays(T, 2))).toBe(false);
    expect(needsRescue(habit({ createdOn: addDays(T, -2) }), [], T, null)).toBe(false);
  });

  it('marks the return rep after a quiet stretch', () => {
    expect(isBackAtIt('h', reps([0, 6]), T)).toBe(true);
    expect(isBackAtIt('h', reps([0, 2]), T)).toBe(false);
    expect(isBackAtIt('h', reps([0]), T)).toBe(false);
  });
});
