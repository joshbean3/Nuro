/**
 * The database seam. Repositories depend on this small interface, so they run against
 * expo-sqlite on device and better-sqlite3 in tests (DECISIONS 016).
 */
export type SqlValue = string | number | null;

export interface Db {
  exec(sql: string): void;
  run(sql: string, params?: SqlValue[]): void;
  all<T>(sql: string, params?: SqlValue[]): T[];
  get<T>(sql: string, params?: SqlValue[]): T | undefined;
  transaction(fn: () => void): void;
}

let instance: Db | null = null;
let opener: (() => Db) | null = null;

/** Registered once at app start (see src/data/openDevice.ts). */
export function setDbOpener(open: () => Db) {
  opener = open;
}

export function db(): Db {
  if (!instance) {
    if (!opener) throw new Error('Database not configured: call setDbOpener() at startup.');
    instance = opener();
  }
  return instance;
}

/** Tests inject an in-memory database. */
export function setDbForTests(d: Db | null) {
  instance = d;
}
