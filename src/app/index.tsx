import { Redirect } from 'expo-router';

/**
 * Entry gate. Decides where a launch lands.
 * M5 adds: send users who haven't finished onboarding to /onboarding.
 */
export default function Index() {
  return <Redirect href="/today" />;
}
