import { settingsRepo } from '@/data/settings';

/**
 * Purchases seam. M9 wires RevenueCat (react-native-purchases) behind this interface; until
 * then a local stub keeps entitlement in settings so gating can be built and tested.
 */
export type PlanId = 'annual' | 'monthly';

export interface PurchasesService {
  hasPlus(): boolean;
  purchase(plan: PlanId): Promise<{ ok: boolean; reason?: string }>;
  restore(): Promise<boolean>;
}

export const purchases: PurchasesService = {
  /** Dev builds can toggle Plus in Settings; release builds stay free until RevenueCat is wired. */
  hasPlus: () => (__DEV__ ? settingsRepo.get('plusDev') : false),
  purchase: async () => ({ ok: false, reason: 'not-connected' }),
  restore: async () => settingsRepo.get('plusDev'),
};
