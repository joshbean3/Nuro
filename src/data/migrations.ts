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
  {
    version: 2,
    sql: `
      CREATE TABLE things_done (
        local_date TEXT NOT NULL,
        item_id TEXT NOT NULL,
        PRIMARY KEY (local_date, item_id)
      );
      CREATE TABLE saved_items (
        id TEXT PRIMARY KEY,
        item_id TEXT NOT NULL,
        title TEXT NOT NULL,
        why TEXT NOT NULL,
        created_on TEXT NOT NULL
      );
      CREATE TABLE cards (
        id TEXT PRIMARY KEY,
        source TEXT NOT NULL,
        source_id TEXT,
        prompt TEXT NOT NULL,
        answer TEXT NOT NULL,
        topic TEXT NOT NULL,
        created_at TEXT NOT NULL,
        state TEXT NOT NULL,
        due TEXT NOT NULL
      );
      CREATE INDEX cards_due ON cards (due);
      CREATE TABLE review_logs (
        id TEXT PRIMARY KEY,
        card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
        grade TEXT NOT NULL,
        was_new INTEGER NOT NULL,
        reviewed_at TEXT NOT NULL,
        local_date TEXT NOT NULL
      );
    `,
  },
  {
    version: 3,
    sql: `
      CREATE TABLE srbai_checks (
        id TEXT PRIMARY KEY,
        habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
        local_date TEXT NOT NULL,
        a1 INTEGER NOT NULL, a2 INTEGER NOT NULL, a3 INTEGER NOT NULL, a4 INTEGER NOT NULL,
        mean REAL NOT NULL
      );
      CREATE TABLE coach_checks (
        id TEXT PRIMARY KEY,
        local_date TEXT NOT NULL,
        answers TEXT NOT NULL
      );
      CREATE TABLE proposals (
        id TEXT PRIMARY KEY,
        check_id TEXT NOT NULL,
        habit_id TEXT NOT NULL,
        kind TEXT NOT NULL,
        change_json TEXT NOT NULL,
        reason TEXT NOT NULL,
        study_ids TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        decided_on TEXT
      );
      CREATE TABLE rescue_dismissals (
        habit_id TEXT PRIMARY KEY,
        until TEXT NOT NULL
      );
    `,
  },
  {
    version: 4,
    sql: `
      CREATE TABLE hard_things (
        id TEXT PRIMARY KEY,
        local_date TEXT NOT NULL,
        theme TEXT NOT NULL,
        minutes INTEGER,
        reflection TEXT,
        done_at TEXT NOT NULL
      );
      CREATE INDEX hard_things_date ON hard_things (local_date);
    `,
  },
  {
    version: 5,
    sql: `
      CREATE TABLE daily_things (
        local_date TEXT NOT NULL,
        kind TEXT NOT NULL,
        item TEXT NOT NULL,
        fetched_at TEXT NOT NULL,
        PRIMARY KEY (local_date, kind)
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
