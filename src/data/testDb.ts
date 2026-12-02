import Database from 'better-sqlite3';

import type { Db, SqlValue } from './db';
import { migrate } from './migrations';

/** In-memory SQLite with the same migrations, for repository tests. */
export function openTestDb(): Db {
  const raw = new Database(':memory:');
  raw.pragma('foreign_keys = ON');
  const d: Db = {
    exec: (sql) => void raw.exec(sql),
    run: (sql, params: SqlValue[] = []) => void raw.prepare(sql).run(...params),
    all: <T,>(sql: string, params: SqlValue[] = []) => raw.prepare(sql).all(...params) as T[],
    get: <T,>(sql: string, params: SqlValue[] = []) => raw.prepare(sql).get(...params) as T | undefined,
    transaction: (fn) => raw.transaction(fn)(),
  };
  migrate(d);
  return d;
}
