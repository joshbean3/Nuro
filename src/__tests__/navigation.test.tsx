import { renderRouter, screen } from 'expo-router/testing-library';

import { setDbForTests } from '@/data/db';
import { habitsRepo } from '@/data/habits';
import { openTestDb } from '@/data/testDb';

beforeEach(() => setDbForTests(openTestDb()));

describe('entry gate and navigation shell', () => {
  it('sends a brand new user to onboarding', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen).toHavePathname('/onboarding/promise');
    expect(screen.getByText('Practice changes your brain.')).toBeTruthy();
  });

  it('sends a user with a plan to Today, with four tabs', async () => {
    habitsRepo.create({ area: 'read', title: '10 pages', weeklyTarget: 4 }, '2024-01-01');
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen).toHavePathname('/today');
    for (const label of ['today', 'practice', 'library', 'you']) {
      expect(screen.getByText(label)).toBeTruthy();
    }
  });
});
