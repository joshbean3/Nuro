import type { FocusArea } from '@/domain/habits';

/** Onboarding copy (FRAMEWORK §4a). One idea per screen. Science lines carry a study id. */
export const ob = {
  step: (n: number, total: number) => `${n} / ${total}`,
  next: 'Continue',
  promise: {
    title: 'Practice changes your brain.',
    sub: '10 minutes a day.',
    body: 'Nuro is a daily practice. A few small habits, done most days, held a little above easy.',
    cta: 'Begin',
  },
  age: {
    title: 'Nuro is for adults.',
    body: 'Please confirm you are 18 or older.',
    yes: "I'm 18 or older",
    no: "I'm under 18",
    blocked: 'Nuro is built for adults for now. Thanks for checking it out.',
  },
  wantBack: {
    label: 'Before we begin',
    title: 'What do you want back?',
    body: 'Pick any that fit. There is no wrong answer.',
    line: 'Stepping away from feeds gives back about an hour a day.',
    options: [
      { value: 'focus', label: 'Focus' },
      { value: 'reading', label: 'Reading' },
      { value: 'sleep', label: 'Sleep' },
      { value: 'learning', label: 'Learning something new' },
      { value: 'offline', label: 'Time off screens' },
    ],
  },
  plasticity: {
    quote:
      '"A structure weak enough to yield to an influence, but strong enough not to yield all at once."',
    quoteBy: 'William James, 1890, on plasticity',
    chartTitle: 'It grew with practice, and faded without it.',
    chartLabels: ['Start', 'Practice', 'Break'],
    age: 'Your age changes the dose, not the possibility.',
    more: 'More studies',
    less: 'Fewer studies',
  },
  areas: {
    label: 'Build your plan',
    title: 'Pick two or three branches to grow.',
    note: 'three is plenty to start.',
    max: 'Three is the most at once. You can add more later.',
  },
  tiny: {
    title: 'Make each one tiny.',
    body: 'Two minutes or less. Small enough to do on a bad day.',
  },
  ifThen: {
    title: 'When will you do it?',
    sentence: (anchor: string, place: string) =>
      `After ${anchor}, I'll do my small things at ${place}.`,
    anchor: 'After',
    place: 'Where',
    env: 'One thing to set up right now',
    envDone: 'Done, it is set up',
    envSkip: 'Skip for now',
  },
  habitsCard: {
    title: 'Habits take time. That is normal.',
    body: 'About 2 months for most people, anywhere from 4 to 335 days. One missed day does not break it. We will track when it starts to feel automatic.',
  },
  target: {
    title: 'How many days a week?',
    body: 'Start a little below what you think you can do. Your coach can raise it later.',
    unit: (n: number) => `${n} days a week`,
    cta: 'Commit to my week',
  },
  firstRep: {
    title: 'Do one now.',
    body: 'Each one takes two minutes or less. Pick one you can do right here.',
    did: 'I did this',
  },
  firstBud: {
    title: 'Your first bud.',
    line: 'Connections that fire together get stronger.',
    cta: 'Keep going',
  },
  notify: {
    title: 'Want a nudge?',
    body: (anchor: string, time: string) =>
      `One reminder at ${time}, around ${anchor}. Nothing else.`,
    yes: 'Remind me',
    no: 'Not now',
  },
  recall: {
    title: 'Saving is not learning. Recalling is.',
    body: 'That is why Nuro asks you to recall what you save, a few cards a day.',
    testing: 'Recall practice',
    rereading: 'Rereading',
  },
  account: {
    title: 'Your progress stays on this phone.',
    body: 'Accounts and sync arrive in a later version. Export your data any time from Settings.',
  },
};

export const AREA_INFO: Record<FocusArea, { mechanism: string; study: string; tiny: string[] }> = {
  move: {
    mechanism: 'The best-supported brain habit we know of.',
    study: 'FA01',
    tiny: ['Walk 10 min', '10 squats', 'Stretch 2 min'],
  },
  learn: {
    mechanism: 'Learning something hard is the workout.',
    study: 'NP10',
    tiny: ['Practice my new skill, 5 min', 'One lesson', 'Learn 5 new words'],
  },
  write: {
    mechanism: 'Writing in your own words is how you find out what you think.',
    study: 'FA08',
    tiny: ['Write 3 sentences', 'One page, longhand', 'Answer one question in writing'],
  },
  read: {
    mechanism: 'Reading is practice for sustained attention.',
    study: 'FA12',
    tiny: ['10 pages, on paper', '5 pages', 'One long article'],
  },
  sleep: {
    mechanism: 'Protect it, do not optimize it.',
    study: 'FA05',
    tiny: ['Screens off 30 min before bed', 'Same bedtime', 'Phone out of the bedroom'],
  },
  stillness: {
    mechanism: 'Practice sitting with your mind.',
    study: 'FA18',
    tiny: ['Sit still, 2 min', '5 slow breaths', 'One minute, no phone'],
  },
  connect: {
    mechanism: 'Talk to one person, for real.',
    study: 'FA04',
    tiny: ['Message one person, for real', 'One call', 'Ask someone one real question'],
  },
};

export const WANT_TO_AREA: Record<string, FocusArea> = {
  focus: 'stillness',
  reading: 'read',
  sleep: 'sleep',
  learning: 'learn',
  offline: 'move',
};

export const ANCHORS = ['morning coffee', 'brushing my teeth', 'lunch', 'getting home', 'dinner'];
export const PLACES = ['in the kitchen', 'at my desk', 'in the bedroom', 'outside'];
export const ENV_ACTIONS = [
  'Book on my pillow',
  'Shoes by the door',
  'Phone charging in another room',
];
