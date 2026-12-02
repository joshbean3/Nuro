import { Pressable, StyleSheet, View } from 'react-native';

import { color, radius, size, space } from '@/theme/tokens';

import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  accessibilityHint?: string;
};

/** Buttons are verbs ("Log rep", "Commit to my week"). Primary is the bottom-pinned CTA. */
export function Button({ label, onPress, kind = 'primary', disabled, accessibilityHint }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        kind === 'primary' && styles.primary,
        kind === 'secondary' && styles.secondary,
        kind === 'ghost' && styles.ghost,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 },
      ]}
    >
      <View>
        <Text variant="headline" color={kind === 'primary' ? 'onAccent' : 'text'}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.cta,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
  },
  primary: { backgroundColor: color.accentGlow },
  secondary: { borderWidth: 1, borderColor: color.line },
  ghost: { minHeight: size.tapMin },
});
