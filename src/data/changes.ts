import { useSyncExternalStore } from 'react';

/**
 * Change notification for local data. Repositories call `notifyChange()` after writes;
 * `useDbVersion()` re-renders subscribers so queries re-run against SQLite.
 */
let version = 0;
const listeners = new Set<() => void>();

export function notifyChange() {
  version += 1;
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useDbVersion(): number {
  return useSyncExternalStore(
    subscribe,
    () => version,
    () => version,
  );
}
