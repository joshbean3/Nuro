// Tests use in-memory SQLite (better-sqlite3) instead of expo-sqlite.
jest.mock('@/data/openDevice', () => ({
  openDeviceDb: () => require('@/data/testDb').openTestDb(),
}));

// Reanimated runs natively; Jest uses a small hand-written mock of the APIs the app uses.
jest.mock('react-native-reanimated', () => require('./test/reanimatedMock'));
