import type { Proposal } from '@/domain/coach';

/** Coach voice: calm, brief, a little dry. Never hype, never guilt (FRAMEWORK §8). */
export const coachCopy = {
  cardTitle: 'Your weekly form check is ready.',
  cardBody: 'About 5 minutes. Look at the week, answer two questions, decide on any changes.',
  cardCta: 'Start form check',
  weekTitle: (n: number) => `Week ${n} form check`,
  weekLine: (done: number, target: number) => `${done} of ${target} this week`,
  weeksOn: (n: number) => (n > 0 ? `Weeks on target: ${n}` : 'A new run starts this week.'),
  covered: 'Covered: rest day',
  reviewed: (n: number) => (n === 1 ? '1 review card this week' : `${n} review cards this week`),
  q1: 'What got in the way this week?',
  q1Options: [
    { value: 'nothing', label: 'Nothing much' },
    { value: 'time', label: 'Time' },
    { value: 'energy', label: 'Energy' },
    { value: 'forgot', label: 'Forgot' },
    { value: 'hard', label: 'Too hard' },
    { value: 'easy', label: 'Too easy' },
  ],
  q2: 'How did the week feel overall?',
  q2Options: [
    { value: 'light', label: 'Light' },
    { value: 'right', label: 'About right' },
    { value: 'heavy', label: 'Heavy' },
  ],
  srbaiTitle: 'How automatic does it feel?',
  srbaiLead: (title: string) => `"${title}"`,
  srbaiScale: '1 = not at all, 7 = completely',
  proposalsTitle: 'Proposed changes',
  noProposals: 'No changes this week. Keep the plan as it is.',
  reasons: {
    readyForMore:
      'You hit most of your target for two weeks and it is starting to feel automatic. Demand a little above comfort is what drives change.',
    tooEasy:
      'You have rated this easy for two weeks. Easy repetition does less than demand just above your level.',
    makeItSmaller:
      'This one has been hard to fit in. A smaller target you hit beats a bigger one you skip.',
    feelsAutomatic:
      'Three check-ins in a row say this runs on its own. Moving it to Automatic frees a slot.',
  } satisfies Record<Proposal['reason'], string>,
  change: (p: Proposal, title: string) =>
    p.change.stage === 'automatic'
      ? `Move "${title}" to Automatic`
      : `"${title}": ${p.change.weeklyTarget} days a week`,
  approve: 'Approve',
  edit: 'Edit',
  notNow: 'Not now',
  next: 'Next',
  finish: 'Done',
  doneTitle: 'Set for next week.',
  doneBody: 'Your plan is updated. See you next week.',
  plusLine: 'Weekly proposals come with Nuro Plus. Here is one, as a preview.',
  seePlus: 'See Nuro Plus',
  note: 'The coach can make mistakes. You always decide.',
};

export const rescueCopy = {
  title: (habit: string) => `"${habit}" has been quiet for a few days.`,
  body: 'Missing happens. Want to make it smaller, move the anchor, or pause it for a week?',
  shrink: 'Make it smaller',
  anchor: 'Move the anchor',
  pause: 'Pause it for a week',
  dismiss: 'Not now',
  backAtIt: 'Back at it',
};
