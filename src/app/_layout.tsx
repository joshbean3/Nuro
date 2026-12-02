import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { setDbOpener } from '@/data/db';
import { openDeviceDb } from '@/data/openDevice';
import { settingsRepo } from '@/data/settings';
import { ensureTodaysThings } from '@/services/curation';
import { setHapticsEnabled } from '@/services/haptics';
import { fontAssets } from '@/theme/fonts';
import { color } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => undefined);
setDbOpener(() => openDeviceDb());
setHapticsEnabled(settingsRepo.get('hapticsEnabled'));

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  // 3 Things: check on every open; fetches only if today's 3 aren't on the device yet.
  useEffect(() => {
    void ensureTodaysThings();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') void ensureTodaysThings();
    });
    return () => sub.remove();
  }, []);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(modals)" options={{ presentation: 'modal' }} />
      </Stack>
    </>
  );
}
