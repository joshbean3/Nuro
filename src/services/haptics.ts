import * as Haptics from 'expo-haptics';

/**
 * Every haptic in the app maps to one event (review doc §11). Components call `haptic(event)`;
 * nothing else imports expo-haptics (lint-enforced). Budget: about 6 per normal daily session.
 */
export type HapticEvent =
  | 'repLogged'
  | 'weeklyTargetHit'
  | 'hardThingDone'
  | 'thingDone'
  | 'doneForToday'
  | 'select'
  | 'cardFlip'
  | 'repairApplied'
  | 'proposalApproved'
  | 'validation'
  | 'failure';

let enabled = true;

export function setHapticsEnabled(value: boolean) {
  enabled = value;
}

const N = Haptics.NotificationFeedbackType;
const I = Haptics.ImpactFeedbackStyle;

export function haptic(event: HapticEvent): void {
  if (!enabled) return;
  const run = async () => {
    switch (event) {
      case 'repLogged':
      case 'doneForToday':
      case 'proposalApproved':
        return Haptics.notificationAsync(N.Success);
      case 'weeklyTargetHit':
        await Haptics.notificationAsync(N.Success);
        setTimeout(() => void Haptics.impactAsync(I.Medium), 120);
        return;
      case 'hardThingDone':
        return Haptics.impactAsync(I.Heavy);
      case 'thingDone':
        return Haptics.impactAsync(I.Light);
      case 'select':
        return Haptics.selectionAsync();
      case 'cardFlip':
      case 'repairApplied':
        return Haptics.impactAsync(I.Soft);
      case 'validation':
        return Haptics.notificationAsync(N.Warning);
      case 'failure':
        return Haptics.notificationAsync(N.Error);
    }
  };
  run().catch(() => undefined);
}
