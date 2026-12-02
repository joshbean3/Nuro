import { addDays, type LocalDate } from '../time';

/**
 * Features arrive by tenure so day 1 feels like two minutes (FRAMEWORK §4c).
 * "Unlock" is an internal term; UI copy says when something arrives.
 */
export type Feature = 'threeThings' | 'review' | 'coach' | 'hardThing';

export interface UnlockInput {
  installedOn: LocalDate | null;
  firstSaveOn: LocalDate | null;
  today: LocalDate;
}

export interface FeatureState {
  available: boolean;
  /** When it becomes available, if known. */
  arrivesOn: LocalDate | null;
}

export function featureStates(i: UnlockInput): Record<Feature, FeatureState> {
  const start = i.installedOn ?? i.today;
  const byDate = (d: LocalDate): FeatureState => ({ available: i.today >= d, arrivesOn: d });
  return {
    threeThings: byDate(start), // day 1 (DECISIONS 020)
    review: { available: i.firstSaveOn !== null, arrivesOn: null },
    coach: byDate(addDays(start, 7)),
    hardThing: byDate(addDays(start, 7)),
  };
}
