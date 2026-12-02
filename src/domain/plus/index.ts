/** Free vs Plus (FRAMEWORK §15). The habit loop and rescue stay free, always. */
export const FREE_CARD_LIMIT = 30;

export type Gate = 'coachProposals' | 'unlimitedCards';

export function canAddCard(hasPlus: boolean, cardCount: number): boolean {
  return hasPlus || cardCount < FREE_CARD_LIMIT;
}
