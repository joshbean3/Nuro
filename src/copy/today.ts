import type { FocusArea } from '@/domain/habits';

/** Today screen copy. Plain, short, no shame (CLAUDE.md copy style). */
export const todayCopy = {
  remaining: (n: number) => (n === 1 ? '1 small thing today.' : `${n} small things today.`),
  doneTitle: 'Done for today.',
  doneNote: 'under 10 minutes in here. the rest is out there.',
  weekLabel: (weekday: string, week: number) => `${weekday} · Week ${week}`,
  progress: (area: string, done: number, target: number) => `${area} · ${done} of ${target}`,
  doneToday: 'Done today',
  weekMet: 'Week met',
  lifetimeReps: (n: number) => `Lifetime reps ${n}`,
  weeksOnTarget: (n: number) => `Week ${n} on target`,
  earnBack: (reps: number) =>
    reps === 1
      ? 'Last week came up short. 1 rep by Wednesday brings it back.'
      : `Last week came up short. ${reps} reps by Wednesday bring it back.`,
  logNext: (title: string) => `Log: ${title}`,
  doneCta: 'Done for today',
  emptyTitle: 'Nothing planned yet.',
  emptyBody: 'Start with three small habits. You can change them any time.',
  starterCta: 'Use a starter plan',
  dotsHint: 'dots = this week. no daily count.',
  undoHint: 'Logged. Tap again to undo.',
};

export const areaLabel: Record<FocusArea, string> = {
  move: 'Move',
  learn: 'Learn',
  write: 'Write',
  read: 'Read',
  sleep: 'Sleep',
  stillness: 'Stillness',
  connect: 'Connect',
};

export const starterPlan: { area: FocusArea; title: string }[] = [
  { area: 'move', title: 'Walk 10 min' },
  { area: 'read', title: '10 pages, on paper' },
  { area: 'stillness', title: 'Sit still, 2 min' },
];
