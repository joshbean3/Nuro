import { create } from 'zustand';

import { DEFAULT_WEEKLY_TARGET, type FocusArea } from '@/domain/habits';

/** Draft plan while onboarding. Nothing is written to the database until "Commit to my week". */
interface Draft {
  wantBack: string[];
  areas: FocusArea[];
  tiny: Partial<Record<FocusArea, string>>;
  anchor: string;
  place: string;
  weeklyTarget: number;
  committed: boolean;
  set: (patch: Partial<Omit<Draft, 'set' | 'reset'>>) => void;
  reset: () => void;
}

const initial = {
  wantBack: [],
  areas: [],
  tiny: {},
  anchor: 'morning coffee',
  place: 'in the kitchen',
  weeklyTarget: DEFAULT_WEEKLY_TARGET,
  committed: false,
};

export const useDraft = create<Draft>((set) => ({
  ...initial,
  set: (patch) => set(patch),
  reset: () => set(initial),
}));
