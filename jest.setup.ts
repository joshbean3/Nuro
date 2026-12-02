// Tests use in-memory SQLite (better-sqlite3) instead of expo-sqlite.
jest.mock('@/data/openDevice', () => ({
  openDeviceDb: () => require('@/data/testDb').openTestDb(),
}));

// Reanimated runs natively; Jest uses a small hand-written mock of the APIs the app uses.
jest.mock('react-native-reanimated', () => require('./test/reanimatedMock'));
jest.mock('@shopify/react-native-skia', () => require('./test/skiaMock'));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  IosAuthorizationStatus: { PROVISIONAL: 3 },
}));
// Native-only modules used by Today's 3 boxes.
jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(async () => ({ type: 'opened' })),
  WebBrowserPresentationStyle: { PAGE_SHEET: 'pageSheet' },
}));
