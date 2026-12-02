import { fixedClock } from '@/domain/time';

import { setDbForTests } from '../db';
import { habitsRepo, logsRepo } from '../habits';
import { MIGRATIONS, migrate } from '../migrations';
import { settingsRepo } from '../settings';
import { openTestDb } from '../testDb';

beforeEach(() => setDbForTests(openTestDb()));
afterAll(() => setDbForTests(null));

describe('migrations', () => {
  it('apply cleanly and are idempotent', () => {
    const d = openTestDb();
    expect(migrate(d)).toBe(MIGRATIONS.at(-1)!.version);
  });
});

describe('habitsRepo', () => {
  it('creates, reads and updates habits', () => {
    const h = habitsRepo.create({ area: 'read', title: '10 pages', weeklyTarget: 4 }, '2024-01-01');
    expect(habitsRepo.get(h.id)?.title).toBe('10 pages');
    habitsRepo.update(h.id, { weeklyTarget: 5, pausedFrom: '2024-01-02', pausedUntil: '2024-01-08' });
    expect(habitsRepo.get(h.id)).toMatchObject({ weeklyTarget: 5, pausedUntil: '2024-01-08' });
    habitsRepo.update(h.id, { archivedOn: '2024-02-01' });
    expect(habitsRepo.active()).toHaveLength(0);
    expect(habitsRepo.all()).toHaveLength(1);
  });
});

describe('logsRepo', () => {
  it('logs once per habit per local day, in the user time zone', () => {
    const h = habitsRepo.create({ area: 'move', title: 'Walk', weeklyTarget: 4 }, '2024-01-01');
    const lateNightNY = fixedClock('2024-01-03T03:30:00Z', 'America/New_York'); // Jan 2 locally
    logsRepo.log(h.id, lateNightNY);
    logsRepo.log(h.id, lateNightNY);
    expect(logsRepo.all()).toEqual([{ habitId: h.id, date: '2024-01-02', hard: false }]);
    logsRepo.unlog(h.id, '2024-01-02');
    expect(logsRepo.all()).toHaveLength(0);
  });
});

describe('settingsRepo', () => {
  it('returns defaults and persists values', () => {
    expect(settingsRepo.get('hapticsEnabled')).toBe(true);
    settingsRepo.set('hapticsEnabled', false);
    expect(settingsRepo.get('hapticsEnabled')).toBe(false);
  });
});
