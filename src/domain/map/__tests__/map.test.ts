import type { Habit, Rep } from '../../habits';
import { addDays } from '../../time';
import { MAP, computeMap, floorFor } from '..';

const h = (id: string, area: Habit['area']): Habit => ({
  id,
  area,
  title: id,
  anchor: null,
  location: null,
  weeklyTarget: 4,
  stage: 'seed',
  createdOn: '2024-01-01',
  pausedFrom: null,
  pausedUntil: null,
  archivedOn: null,
});

const T = '2024-03-01';
const habits = [h('r', 'read'), h('m', 'move')];
const daily = (habitId: string, days: number, end = T): Rep[] =>
  Array.from({ length: days }, (_, i) => ({ habitId, date: addDays(end, -i) }));
const branch = (reps: Rep[], area = 'read', today = T) =>
  computeMap(habits, reps, today).branches.find((b) => b.area === area)!;

describe('practice map', () => {
  it('grows with reps', () => {
    expect(branch(daily('r', 3)).brightness).toBeLessThan(branch(daily('r', 10)).brightness);
    expect(branch([]).brightness).toBe(0);
  });

  it('fades by half-life when practice stops', () => {
    const reps = daily('r', 10);
    const now = branch(reps).brightness;
    const later = branch(reps, 'read', addDays(T, MAP.halfLifeDays * 3)).brightness;
    expect(later).toBeLessThan(now);
  });

  it('never fades below a floor that rises with lifetime reps', () => {
    const many = daily('r', 60);
    const muchLater = branch(many, 'read', addDays(T, 365));
    expect(muchLater.brightness).toBeCloseTo(muchLater.floor, 5);
    expect(muchLater.floor).toBeGreaterThan(0);
    expect(muchLater.dormant).toBe(true);
    expect(floorFor(100)).toBeGreaterThan(floorFor(10));
    expect(floorFor(100_000)).toBeLessThanOrEqual(MAP.maxFloor);
  });

  it('counts hard reps double', () => {
    const easy = branch([{ habitId: 'r', date: T }]).brightness;
    const hard = branch([{ habitId: 'r', date: T, hard: true }]).brightness;
    expect(hard).toBeGreaterThan(easy);
  });

  it('caps glow per area per day', () => {
    const binge = Array.from({ length: 10 }, () => ({ habitId: 'r', date: T }));
    expect(branch(binge).brightness).toBe(branch(binge.slice(0, MAP.dailyCap)).brightness);
  });

  it('links areas practiced on the same day', () => {
    const state = computeMap(habits, [...daily('r', 3), ...daily('m', 3)], T);
    expect(state.links).toHaveLength(1);
    expect(state.links[0]).toMatchObject({ a: 'move', b: 'read' });
  });

  it('brightness stays within 0..1', () => {
    const b = branch(daily('r', 500));
    expect(b.brightness).toBeGreaterThan(0.9);
    expect(b.brightness).toBeLessThanOrEqual(1);
  });

  it('adds Hard Thing reps to their area at double weight', () => {
    const state = computeMap(habits, [], T, [{ area: 'learn', date: T, hard: true }]);
    expect(state.branches.find((b) => b.area === 'learn')!.brightness).toBeGreaterThan(0);
  });

  it('ignores future-dated reps', () => {
    expect(branch([{ habitId: 'r', date: addDays(T, 1) }]).brightness).toBe(0);
  });
});
