import { featureStates } from '..';

describe('feature arrival by tenure', () => {
  const at = (today: string, firstSaveOn: string | null = null) =>
    featureStates({ installedOn: '2024-01-01', firstSaveOn, today });

  it('day 1 has the core loop and 3 Things', () => {
    const s = at('2024-01-01');
    expect(s.threeThings.available).toBe(true);
    expect(s.review.available).toBe(false);
    expect(s.coach.available).toBe(false);
    expect(s.hardThing.available).toBe(false);
  });

  it('coach and Hard Thing arrive after week 1', () => {
    expect(at('2024-01-07').coach.available).toBe(false);
    expect(at('2024-01-08').coach).toEqual({ available: true, arrivesOn: '2024-01-08' });
    expect(at('2024-01-08').hardThing.available).toBe(true);
  });

  it('review arrives with the first saved item, not by date', () => {
    expect(at('2024-03-01').review.available).toBe(false);
    expect(at('2024-01-02', '2024-01-02').review.available).toBe(true);
  });
});
