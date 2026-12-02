export const settingsCopy = {
  title: 'Settings',
  reminders: 'Reminder',
  reminderHelp: 'One reminder a day at a time you pick. Nothing else.',
  reminderOn: 'Daily reminder',
  reminderBody: (title: string | null) =>
    title ? `Next small thing: ${title}.` : 'Your small things are ready.',
  feel: 'Feel',
  haptics: 'Haptics',
  data: 'Your data',
  dataHelp: 'Everything lives on this phone. Export it or delete it any time.',
  export: 'Export my data',
  deleteAll: 'Delete all data',
  deleteTitle: 'Delete all data?',
  deleteBody: 'This removes every habit, rep and setting from this phone. It cannot be undone.',
  cancel: 'Cancel',
  confirmDelete: 'Delete',
  about: 'About',
  aboutBody:
    'Nuro is a daily practice app. Science notes cite the studies behind them; tap any badge to read the source.',
  mapCaption: 'A map of your practice, not a scan of your brain.',
  dev: 'Developer',
  devShift: (n: number) => `Clock offset: ${n} days`,
  plusDay: '+1 day',
  plusWeek: '+7 days',
  resetClock: 'Reset clock',
  seedHistory: 'Seed 3 weeks of history',
  close: 'Close',
  permissionDenied: 'Notifications are off for Nuro in iOS Settings.',
};

export const REMINDER_TIMES = ['06:30', '07:30', '08:30', '12:00', '18:00', '20:00'];
