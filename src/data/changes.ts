import { useMemo, useSyncExternalStore } from 'react';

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

/**
 * Run a synchronous local query and re-run it whenever local data changes.
 * The query reads SQLite directly, so its only real dependency is the change version.
 */
export function useDbQuery<T>(query: () => T): T {
  const v = useDbVersion();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run on data version only
  return useMemo(() => query(), [v]);
}
