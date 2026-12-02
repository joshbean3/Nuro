/** Onboarding screen slugs, in order (FRAMEWORK §4a). studies.json `usedIn` references these. */
export const ONBOARDING_SLUGS = [
  'promise',
  'age-gate',
  'want-back',
  'evidence-plasticity',
  'focus-areas',
  'tiny-habits',
  'if-then',
  'evidence-habits',
  'weekly-target',
  'first-rep',
  'first-bud',
  'notifications',
  'evidence-recall',
  'account',
  'trial-timeline',
  'paywall',
] as const;

export type OnboardingSlug = (typeof ONBOARDING_SLUGS)[number];
