import { fireEvent, render, screen } from '@testing-library/react-native';

import { setDbForTests } from '@/data/db';
import { openTestDb } from '@/data/testDb';

import { TodayScreen } from '../TodayScreen';

beforeEach(() => setDbForTests(openTestDb()));

describe('Today core loop', () => {
  it('goes from empty, to a plan, to done for today', async () => {
    await render(<TodayScreen />);
    await fireEvent.press(screen.getByText('Use a starter plan'));
    expect(screen.getByText('3 small things today.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Log: Walk 10 min'));
    expect(screen.getByText('2 small things today.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Log: 10 pages, on paper'));
    await fireEvent.press(screen.getByText('Log: Sit still, 2 min'));
    expect(screen.getByText('Done for today.')).toBeTruthy();
    expect(screen.getByText('Done for today')).toBeTruthy();
    expect(screen.getByText('LIFETIME REPS 3')).toBeTruthy();
  });

  it('undoes a rep by tapping the row again', async () => {
    await render(<TodayScreen />);
    await fireEvent.press(screen.getByText('Use a starter plan'));
    await fireEvent.press(screen.getByText('Walk 10 min'));
    expect(screen.getByText('2 small things today.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Walk 10 min'));
    expect(screen.getByText('3 small things today.')).toBeTruthy();
  });
});
