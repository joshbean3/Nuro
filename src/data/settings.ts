import { notifyChange } from './changes';
import { db } from './db';

/** Small typed key-value settings stored as JSON. */
export interface Settings {
  hapticsEnabled: boolean;
  installedOn: string | null;
  onboardingDone: boolean;
  reminderEnabled: boolean;
  /** "HH:MM", local time. */
  reminderTime: string;
  /** Dev-only entitlement until RevenueCat is wired (M9). */
  plusDev: boolean;
  /** Topic chips for 3 Things. */
  interests: string[];
  hardTheme: string | null;
  hardPerWeek: number;
}

const DEFAULTS: Settings = {
  hapticsEnabled: true,
  installedOn: null,
  onboardingDone: false,
  reminderEnabled: false,
  reminderTime: '07:30',
  plusDev: false,
  interests: [],
  hardTheme: null,
  hardPerWeek: 3,
};

export const settingsRepo = {
  get<K extends keyof Settings>(key: K): Settings[K] {
    const row = db().get<{ value: string }>('SELECT value FROM settings WHERE key = ?', [key]);
    return row ? (JSON.parse(row.value) as Settings[K]) : DEFAULTS[key];
  },
  set<K extends keyof Settings>(key: K, value: Settings[K]): void {
    db().run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, JSON.stringify(value)]);
    notifyChange();
  },
};

/** Every table the user owns. Used by export and "delete all data". */
export const USER_TABLES = [
  'daily_things',
  'hard_things',
  'proposals',
  'coach_checks',
  'srbai_checks',
  'rescue_dismissals',
  'review_logs',
  'cards',
  'saved_items',
  'things_done',
  'habit_logs',
  'habits',
  'settings',
];

export function exportAll(): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = {};
  for (const table of USER_TABLES) out[table] = db().all(`SELECT * FROM ${table}`);
  return out;
}

export function deleteAllData(): void {
  db().transaction(() => {
    for (const table of USER_TABLES) db().run(`DELETE FROM ${table}`);
  });
  notifyChange();
}
