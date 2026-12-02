import * as Notifications from 'expo-notifications';

/**
 * Local reminders (review doc §8). Default cap: one per day, restating the user's own plan.
 * No marketing pushes, no guilt copy. Quiet hours are the user's choice of time.
 */
/** iOS UNAuthorizationStatus.provisional (quiet delivery to Notification Center). */
const IOS_PROVISIONAL = 3;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function requestReminderPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const res = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: false, allowBadge: false, allowProvisional: true },
  });
  return res.granted || res.ios?.status === IOS_PROVISIONAL;
}

/** Replace any scheduled reminder with one daily reminder at HH:MM. */
export async function scheduleDailyReminder(time: string, body: string): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const [hour, minute] = time.split(':').map(Number) as [number, number];
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Nuro', body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute },
  });
}

export async function cancelReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
