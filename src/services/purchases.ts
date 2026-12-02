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
  hasPlus: () => settingsRepo.get('plusDev'),
  purchase: async () => ({ ok: false, reason: 'not-connected' }),
  restore: async () => settingsRepo.get('plusDev'),
};
