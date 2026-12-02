import { FOCUS_AREAS, type FocusArea, type Habit, type Rep } from '../habits';
import { daysBetween, type LocalDate } from '../time';

/**
 * Practice map math (FRAMEWORK §11). A metaphor, not a measurement: these are design
 * constants chosen to feel right, each tied to a plasticity principle, not physiology.
 */
export const MAP = {
  /** Use it or lose it [NP04]: glow halves every 21 days without practice. */
  halfLifeDays: 21,
  /** Effort is the signal [NP13]: Hard Thing reps count double. */
  hardWeight: 2,
  /** Reps per area per day that can add glow (keeps one binge day from lighting everything). */
  dailyCap: 2,
  /** Glow units for a branch to read as about 63% bright. */
  saturation: 4,
  /** Skill stays as volume settles [NP08, NP20]: floor rises with lifetime reps, up to this. */
  maxFloor: 0.45,
  /** Below this, a branch is drawn as dormant (desaturated). */
  dormantBelow: 0.18,
} as const;

export interface Branch {
  area: FocusArea;
  /** 0..1 display brightness, never below the floor once practiced. */
  brightness: number;
  floor: number;
  lifetimeReps: number;
  dormant: boolean;
  /** Part of the current plan (an active habit exists in this area). */
  inPlan: boolean;
}

export interface Link {
  a: FocusArea;
  b: FocusArea;
  /** 0..1 strength of practicing both areas on the same day, decayed like glow. */
  strength: number;
}

export interface MapState {
  branches: Branch[];
  links: Link[];
}

const decay = (ageDays: number) => Math.pow(0.5, Math.max(0, ageDays) / MAP.halfLifeDays);

export function floorFor(lifetimeReps: number): number {
  if (lifetimeReps <= 0) return 0;
  return Math.min(MAP.maxFloor, 0.1 * Math.log2(1 + lifetimeReps / 4));
}

/** A rep that isn't tied to a habit (a Hard Thing), placed on an area's branch. */
export interface AreaRep {
  area: FocusArea;
  date: LocalDate;
  hard: boolean;
}

export function computeMap(
  habits: readonly Habit[],
  habitReps: readonly Rep[],
  today: LocalDate,
  extra: readonly AreaRep[] = [],
): MapState {
  const areaOf = new Map<string, FocusArea>(habits.map((h) => [h.id, h.area]));
  extra.forEach((e, i) => areaOf.set(`__extra${i}`, e.area));
  const reps: Rep[] = [
    ...habitReps,
    ...extra.map((e, i) => ({ habitId: `__extra${i}`, date: e.date, hard: e.hard })),
  ];
  const glow = new Map<FocusArea, number>();
  const lifetime = new Map<FocusArea, number>();
  const perDay = new Map<string, number>(); // area|date -> reps counted
  const areasByDay = new Map<LocalDate, Set<FocusArea>>();

  for (const r of reps) {
    if (r.date > today) continue;
    const area = areaOf.get(r.habitId);
    if (!area) continue;
    lifetime.set(area, (lifetime.get(area) ?? 0) + 1);
    const key = `${area}|${r.date}`;
    const counted = perDay.get(key) ?? 0;
    if (counted < MAP.dailyCap) {
      perDay.set(key, counted + 1);
      const w = r.hard ? MAP.hardWeight : 1;
      glow.set(area, (glow.get(area) ?? 0) + w * decay(daysBetween(r.date, today)));
    }
    if (!areasByDay.has(r.date)) areasByDay.set(r.date, new Set());
    areasByDay.get(r.date)!.add(area);
  }

  const planned = new Set(habits.filter((h) => !h.archivedOn).map((h) => h.area));
  const branches: Branch[] = FOCUS_AREAS.map((area) => {
    const life = lifetime.get(area) ?? 0;
    const floor = floorFor(life);
    const raw = 1 - Math.exp(-(glow.get(area) ?? 0) / MAP.saturation);
    const brightness = Math.max(floor, raw);
    return {
      area,
      brightness,
      floor,
      lifetimeReps: life,
      dormant: life > 0 && raw < MAP.dormantBelow,
      inPlan: planned.has(area),
    };
  });

  const pairGlow = new Map<string, number>();
  for (const [date, set] of areasByDay) {
    const list = [...set].sort();
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const k = `${list[i]}|${list[j]}`;
        pairGlow.set(k, (pairGlow.get(k) ?? 0) + decay(daysBetween(date, today)));
      }
  }
  const links: Link[] = [...pairGlow].map(([k, g]) => {
    const [a, b] = k.split('|') as [FocusArea, FocusArea];
    return { a, b, strength: 1 - Math.exp(-g / MAP.saturation) };
  });

  return { branches, links };
}
