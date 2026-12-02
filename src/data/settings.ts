import { notifyChange } from './changes';
import { db } from './db';

/** Small typed key-value settings stored as JSON. */
export interface Settings {
  hapticsEnabled: boolean;
  installedOn: string | null;
  onboardingDone: boolean;
}

const DEFAULTS: Settings = { hapticsEnabled: true, installedOn: null, onboardingDone: false };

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
