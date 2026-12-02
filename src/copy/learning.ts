import type { EvidenceLabel, ThingKind } from '@/domain/things';

export const libraryCopy = {
  label: "Today's 3",
  title: '3 things worth your attention.',
  cap: 'Three a day. That is the whole feed.',
  arrives: 'Your first 3 Things arrive tomorrow.',
  pickTitle: 'What are you curious about?',
  pickBody: 'Pick a few. One pick a day stays just outside these, to keep it fresh.',
  pickCta: 'Show my 3',
  kind: { watch: 'Watch', read: 'Read', listen: 'Listen' } as Record<ThingKind, string>,
  evidence: {
    'meta-analysis': 'Meta-analysis',
    rct: 'RCT',
    observational: 'Observational',
    preprint: 'Preprint',
    essay: 'Essay',
    talk: 'Talk',
  } as Record<EvidenceLabel, string>,
  why: (topic: string | null) =>
    topic ? `Because you picked ${topic}.` : 'A little outside your picks, on purpose.',
  sample: 'Sample pick',
  open: 'Open',
  done: 'Mark done',
  save: 'Save',
  saved: 'Saved',
  doneAll: 'Done for today. Back tomorrow.',
  savedTitle: 'Saved',
  minutes: (n: number) => `${n} min`,
};

export const INTERESTS = [
  { value: 'learning', label: 'Learning' },
  { value: 'focus', label: 'Focus' },
  { value: 'craft', label: 'Craft' },
  { value: 'stillness', label: 'Stillness' },
  { value: 'time', label: 'Time' },
  { value: 'nature', label: 'Nature' },
  { value: 'science', label: 'Science' },
];

export const saveCopy = {
  title: 'Why are you saving this?',
  body: 'One sentence, in your own words. It comes back later as a recall card.',
  placeholder: 'I saved this because...',
  cta: 'Save',
  cancel: 'Cancel',
  tooShort: 'A few words is enough, but it has to be yours.',
};

export const reviewCopy = {
  title: 'Review',
  count: (n: number) => (n === 1 ? '1 card' : `${n} cards`),
  start: (n: number) => `Start review (${n === 1 ? '1 card' : `${n} cards`})`,
  arrives: 'Review arrives after your first save.',
  none: 'Nothing due. Back tomorrow.',
  typeFirst: 'Say or type your answer first.',
  placeholder: 'Your answer',
  reveal: 'Reveal',
  yours: 'What you wrote',
  grades: { again: 'Again', hard: 'Hard', good: 'Good', easy: 'Easy' },
  done: (n: number) => `Done for today. ${n === 1 ? '1 card' : `${n} cards`} reviewed.`,
  close: 'Close',
};

export const practiceCopy = {
  title: 'Practice',
  habits: 'Habits',
  review: 'Review',
  add: 'Add a habit',
  max: 'Three habits at once is the limit while they are building.',
  edit: 'Edit',
  target: (n: number) => `${n} days a week`,
  pause: 'Pause for a week',
  paused: (until: string) => `Paused through ${until}`,
  resume: 'Resume now',
  archive: 'Retire this habit',
  archiveTitle: 'Retire this habit?',
  archiveBody: 'It leaves your plan. Its reps stay on your map and in your lifetime count.',
  save: 'Save',
  close: 'Close',
  titleLabel: 'The practice',
  areaLabel: 'Branch',
};
