import { FREE_CARD_LIMIT, canAddCard } from '..';

describe('Plus gates', () => {
  it('free users keep up to 30 active cards', () => {
    expect(canAddCard(false, FREE_CARD_LIMIT - 1)).toBe(true);
    expect(canAddCard(false, FREE_CARD_LIMIT)).toBe(false);
    expect(canAddCard(true, 500)).toBe(true);
  });
});
