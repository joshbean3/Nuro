import { addDays, systemClock, type Clock } from '@/domain/time';

/**
 * The app's clock. Dev builds can shift it by whole days to test weekly rules on device.
 * Everything that needs "now" takes this clock; nothing calls new Date() for business logic.
 */
let offsetDays = 0;

export const appClock: Clock = {
  now: () => new Date(systemClock.now().getTime() + offsetDays * 86_400_000),
  timeZone: () => systemClock.timeZone(),
};

export function devShiftDays(n: number) {
  if (__DEV__) offsetDays += n;
}

export function devOffsetDays() {
  return offsetDays;
}

export { addDays };
