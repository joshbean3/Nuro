import { Redirect } from 'expo-router';

import { habitsRepo } from '@/data/habits';
import { settingsRepo } from '@/data/settings';

/**
 * Entry gate. New users go to onboarding; everyone else lands on Today.
 * Users with habits but no flag (pre-onboarding builds) are treated as onboarded.
 */
export default function Index() {
  const done = settingsRepo.get('onboardingDone') || habitsRepo.active().length > 0;
  if (!done)
    return <Redirect href={{ pathname: '/onboarding/[slug]', params: { slug: 'promise' } }} />;
  return <Redirect href="/today" />;
}
