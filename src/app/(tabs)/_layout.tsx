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
      <Tabs.Screen name="practice" options={{ title: 'practice' }} />
      <Tabs.Screen name="library" options={{ title: 'library' }} />
      <Tabs.Screen name="you" options={{ title: 'you' }} />
    </Tabs>
  );
}
