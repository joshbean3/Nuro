import { THEMES, hardThingDueToday, secondsLeft, themeSpec } from '..';

describe('Hard Thing schedule', () => {
  it('shows until the weekly count is met', () => {
    expect(hardThingDueToday([], 3, '2024-01-03')).toBe(true);
    expect(hardThingDueToday(['2024-01-01', '2024-01-02'], 3, '2024-01-03')).toBe(true);
    expect(hardThingDueToday(['2024-01-01', '2024-01-02', '2024-01-03'], 3, '2024-01-04')).toBe(
      false,
    );
  });

  it('hides once done today and resets each Monday', () => {
    expect(hardThingDueToday(['2024-01-03'], 3, '2024-01-03')).toBe(false);
    expect(hardThingDueToday(['2024-01-01', '2024-01-02', '2024-01-03'], 3, '2024-01-08')).toBe(
      true,
    );
  });
});

describe('timer', () => {
  it('counts down from a start instant, minus paused time', () => {
    expect(secondsLeft(0, 600, 60_000)).toBe(540);
    expect(secondsLeft(0, 600, 60_000, 30_000)).toBe(570);
    expect(secondsLeft(0, 600, 10_000_000)).toBe(0);
  });
});

describe('themes', () => {
  it('every theme maps to a map branch', () => {
    expect(THEMES).toHaveLength(7);
    expect(themeSpec('longRead')).toMatchObject({ minutes: 30, area: 'read' });
  });
});
