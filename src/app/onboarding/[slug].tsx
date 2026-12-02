import { Redirect, useLocalSearchParams } from 'expo-router';

import { ONBOARDING_SLUGS, type OnboardingSlug } from '@/features/onboarding/slugs';
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen';

export default function OnboardingRoute() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  if (!ONBOARDING_SLUGS.includes(slug as OnboardingSlug)) {
    return <Redirect href={{ pathname: '/onboarding/[slug]', params: { slug: 'promise' } }} />;
  }
  return <OnboardingScreen slug={slug as OnboardingSlug} />;
}
