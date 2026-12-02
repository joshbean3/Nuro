import type { ThingKind } from '@/domain/things/contract';

/** 3 Things copy (FRAMEWORK §9). */
export const thingsCopy = {
  label: "Today's 3",
  pageSub: 'One video, one newsletter post, one article. Tap one to open it.',
  expand: 'Show',
  collapse: 'Hide',
  openHint: 'Opens the full item',
  title: '3 things worth your attention.',
  doneAll: 'Done for today. Back tomorrow.',
  cap: 'Three a day. That is the whole feed.',
  kind: { video: 'Watch', newsletter: 'Newsletter', article: 'Read' } as Record<ThingKind, string>,
  loading: "Finding today's 3. This takes a minute the first time each day.",
  loadingSlot: 'Looking',
  missing: (kind: ThingKind) =>
    ({ video: "Today's video", newsletter: "Today's newsletter", article: "Today's article" })[
      kind
    ] + ' is still on its way.',
  unconfigured:
    'The curator is not connected in this build, so nothing is shown rather than placeholders.',
  retry: 'Try again',
  play: 'Play',
  read: 'Read',
  done: 'Mark done',
  doneMark: 'Done',
  save: 'Save',
  saved: 'Saved',
  free: 'Free to read',
  freeWatch: 'Free to watch',
  minutes: (n: number | null, kind: ThingKind) =>
    n ? `${n} min${kind === 'video' ? '' : ' read'}` : '',
  tune: 'Tune topics',
  tuneTitle: 'What are you curious about?',
  tuneBody: 'Your 3 follow these. Changes apply from tomorrow so today stays steady.',
  tuneDone: 'Done',
  savedTitle: 'Saved',
  curatorNote: 'Picked and checked for you: free to access, and screened for safety.',
};
