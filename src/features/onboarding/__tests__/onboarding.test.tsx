import { fireEvent, render, screen } from '@testing-library/react-native';

import { setDbForTests } from '@/data/db';
import { habitsRepo, logsRepo } from '@/data/habits';
import { openTestDb } from '@/data/testDb';

import { OnboardingScreen } from '../OnboardingScreen';
import { ONBOARDING_SLUGS } from '../slugs';
import { useDraft } from '../store';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

beforeEach(() => {
  setDbForTests(openTestDb());
  useDraft.getState().reset();
});

describe('onboarding', () => {
  it.each(ONBOARDING_SLUGS)('renders %s without crashing', async (slug) => {
    await render(<OnboardingScreen slug={slug} />);
    expect(screen.toJSON()).toBeTruthy();
  });

  it('commits the plan at the weekly target step and logs the first rep', async () => {
    useDraft.getState().set({
      areas: ['read', 'move'],
      tiny: { read: '5 pages', move: 'Walk 10 min' },
      weeklyTarget: 3,
    });
    await render(<OnboardingScreen slug="weekly-target" />);
    await fireEvent.press(screen.getByText('Commit to my week'));
    const habits = habitsRepo.active();
    expect(habits.map((h) => h.title).sort()).toEqual(['5 pages', 'Walk 10 min']);
    expect(habits.every((h) => h.weeklyTarget === 3 && h.anchor === 'morning coffee')).toBe(true);

    await render(<OnboardingScreen slug="first-rep" />);
    await fireEvent.press(screen.getAllByText('I did this')[0]!);
    expect(logsRepo.all()).toHaveLength(1);
  });

  it('caps focus areas at three', async () => {
    await render(<OnboardingScreen slug="focus-areas" />);
    for (const a of ['Move', 'Read', 'Write', 'Sleep']) await fireEvent.press(screen.getByText(a));
    expect(useDraft.getState().areas).toEqual(['move', 'read', 'write']);
  });
});
