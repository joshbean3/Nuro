import { themeSpec, type HardTheme } from '@/domain/hardThing';
import type { AreaRep } from '@/domain/map';
import type { Clock, LocalDate } from '@/domain/time';
import { today } from '@/domain/time';

import { notifyChange } from './changes';
import { db } from './db';
import { newId } from './ids';

export const hardRepo = {
  doneDates(): LocalDate[] {
    return db().all<{ d: string }>('SELECT DISTINCT local_date AS d FROM hard_things').map((r) => r.d);
  },
  /** Hard Things as map reps on their theme's branch, counted double. */
  asAreaReps(): AreaRep[] {
    return db()
      .all<{ local_date: string; theme: string }>('SELECT local_date, theme FROM hard_things')
      .map((r) => ({ area: themeSpec(r.theme as HardTheme).area, date: r.local_date, hard: true }));
  },
  complete(theme: HardTheme, minutes: number | null, reflection: string | null, clock: Clock): void {
    db().run('INSERT INTO hard_things (id, local_date, theme, minutes, reflection, done_at) VALUES (?, ?, ?, ?, ?, ?)', [
      newId(),
      today(clock),
      theme,
      minutes,
      reflection?.trim() || null,
      clock.now().toISOString(),
    ]);
    notifyChange();
  },
};
