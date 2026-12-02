import type { Db } from './db';

/**
 * Append-only migrations. Never edit a shipped migration; add a new one.
 * Derived state (weekly progress, map glow) is computed, not stored (DECISIONS 004).
 */
export const MIGRATIONS: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE habits (
        id TEXT PRIMARY KEY,
        area TEXT NOT NULL,
        title TEXT NOT NULL,
        anchor TEXT,
        location TEXT,
        weekly_target INTEGER NOT NULL,
        stage TEXT NOT NULL DEFAULT 'seed',
        created_on TEXT NOT NULL,
        paused_from TEXT,
        paused_until TEXT,
        archived_on TEXT,
        sort INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE habit_logs (
        id TEXT PRIMARY KEY,
        habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        local_date TEXT NOT NULL,
        tz TEXT NOT NULL,
        logged_at TEXT NOT NULL,
        hard INTEGER NOT NULL DEFAULT 0,
        difficulty INTEGER,
        enjoyment INTEGER,
        UNIQUE (habit_id, local_date)
      );
      CREATE INDEX habit_logs_date ON habit_logs (local_date);
      CREATE TABLE settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `,
  },
];

export function migrate(d: Db): number {
  const row = d.get<{ user_version: number }>('PRAGMA user_version');
  let current = row?.user_version ?? 0;
  for (const m of MIGRATIONS) {
    if (m.version <= current) continue;
    d.transaction(() => {
      d.exec(m.sql);
      d.exec(`PRAGMA user_version = ${m.version}`);
    });
    current = m.version;
  }
  return current;
}
