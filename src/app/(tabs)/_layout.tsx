import { Tabs } from 'expo-router';

import { color } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.bg },
        tabBarStyle: { backgroundColor: color.bg, borderTopColor: color.surface },
        tabBarActiveTintColor: color.accentGlow,
        tabBarInactiveTintColor: color.textMuted,
        tabBarIcon: () => null,
        tabBarIconStyle: { display: 'none' },
        tabBarLabelStyle: { fontSize: 15 },
      }}
    >
      <Tabs.Screen name="today" options={{ title: 'today' }} />
      <Tabs.Screen name="things" options={{ title: '3 things' }} />
      <Tabs.Screen name="habits" options={{ title: 'habits' }} />
      <Tabs.Screen name="review" options={{ title: 'review' }} />
      <Tabs.Screen name="you" options={{ title: 'you' }} />
    </Tabs>
  );
}
