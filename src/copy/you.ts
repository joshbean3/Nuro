/** You tab copy. The map caption is mandatory on every map view (CLAUDE.md). */
export const youCopy = {
  label: 'You',
  title: 'Your practice',
  mapCaption: 'A map of your practice, not a scan of your brain.',
  empty: 'Your map fills in after your first rep.',
  lifetime: 'Lifetime reps',
  weeks: 'Weeks on target',
  thisWeek: 'This week',
  budNote: 'one bud per rep. a full row makes the week.',
  settings: 'Settings',
  state: (bright: number, dormant: boolean) =>
    dormant ? 'resting' : bright > 0.6 ? 'bright' : bright > 0.25 ? 'growing' : 'just started',
  a11ySummary: (parts: string[]) =>
    parts.length ? `Practice map. ${parts.join('. ')}.` : 'Practice map. No practice yet.',
};
