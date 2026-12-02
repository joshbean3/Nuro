import * as SQLite from 'expo-sqlite';

import type { Db, SqlValue } from './db';
import { migrate } from './migrations';

/** expo-sqlite adapter (synchronous API keeps Today rendering from local data with no waiting). */
export function openDeviceDb(name = 'nuro.db'): Db {
  const raw = SQLite.openDatabaseSync(name);
  const adapter: Db = {
    exec: (sql) => raw.execSync(sql),
    run: (sql, params: SqlValue[] = []) => void raw.runSync(sql, params),
    all: <T,>(sql: string, params: SqlValue[] = []) => raw.getAllSync<T>(sql, params),
    get: <T,>(sql: string, params: SqlValue[] = []) => raw.getFirstSync<T>(sql, params) ?? undefined,
    transaction: (fn) => raw.withTransactionSync(fn),
  };
  adapter.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  migrate(adapter);
  return adapter;
}
