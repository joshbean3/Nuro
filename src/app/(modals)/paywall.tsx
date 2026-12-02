import { router } from 'expo-router';

import { Paywall } from '@/features/plus/Paywall';
import { Screen } from '@/ui/Screen';

export default function PaywallRoute() {
  return (
    <Screen>
      <Paywall onDone={() => router.back()} />
    </Screen>
  );
}
