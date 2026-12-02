import { fireEvent, render, screen } from '@testing-library/react-native';

import { setDbForTests } from '@/data/db';
import { openTestDb } from '@/data/testDb';

import { TodayScreen } from '../TodayScreen';

beforeEach(() => setDbForTests(openTestDb()));

describe('Today core loop', () => {
  it('reaches done for today once habits and 3 Things are done', async () => {
    const { thingsRepo } = require('@/data/things');
    const { today } = require('@/domain/time');
    const { appClock } = require('@/services/clock');
    const d = today(appClock);
    const kinds = ['video', 'newsletter', 'article'];
    thingsRepo.store(
      d,
      kinds.map((kind, i) => ({
        id: `t${i}`,
        kind,
        url: `https://example.org/${i}`,
        title: kind,
        source: 's',
        author: null,
        minutes: 5,
        description: null,
        image: null,
        embedId: kind === 'video' ? 'abcdefghijk' : null,
        topics: [],
        why: '',
        sample: false,
      })),
      'now',
    );
    kinds.forEach((_, i) => thingsRepo.markDone(`t${i}`, d));
    await render(<TodayScreen />);
    await fireEvent.press(screen.getByText('Use a starter plan'));
    for (const label of ['Log: Walk 10 min', 'Log: 10 pages, on paper', 'Log: Sit still, 2 min']) {
      await fireEvent.press(screen.getByText(label));
    }
    expect(screen.getByText('Done for today.')).toBeTruthy();
  });

  it('goes from empty, to a plan, to done for today', async () => {
    await render(<TodayScreen />);
    await fireEvent.press(screen.getByText('Use a starter plan'));
    // 3 habits + 3 Things (available from day 1).
    expect(screen.getByText('4 small things today.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Log: Walk 10 min'));
    expect(screen.getByText('3 small things today.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Log: 10 pages, on paper'));
    await fireEvent.press(screen.getByText('Log: Sit still, 2 min'));
    expect(screen.getByText('1 small thing today.')).toBeTruthy();
    // Only Today's 3 remain; they are on the page, so no bottom button.
    expect(screen.queryByText(/^Log:|^Open:/)).toBeNull();
    expect(screen.getByText('LIFETIME REPS 3')).toBeTruthy();
  });

  it('undoes a rep by tapping the row again', async () => {
    await render(<TodayScreen />);
    await fireEvent.press(screen.getByText('Use a starter plan'));
    await fireEvent.press(screen.getByText('Walk 10 min'));
    expect(screen.getByText('3 small things today.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Walk 10 min'));
    expect(screen.getByText('4 small things today.')).toBeTruthy();
  });
});
