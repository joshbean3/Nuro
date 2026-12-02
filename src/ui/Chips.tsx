import { Pressable, StyleSheet, View } from 'react-native';

import { haptic } from '@/services/haptics';
import { color, radius, space } from '@/theme/tokens';

import { Text } from './Text';

type Props<T extends string> = {
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onToggle: (value: T) => void;
};

/** Pill chips for single or multi select. Selection haptic only. */
export function Chips<T extends string>({ options, selected, onToggle }: Props<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const on = selected.includes(o.value);
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => {
              haptic('select');
              onToggle(o.value);
            }}
            style={[styles.chip, on && styles.on]}
          >
            <Text variant="callout" color={on ? 'onAccent' : 'text'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.line,
  },
  on: { backgroundColor: color.accentGlow, borderColor: color.accentGlow },
});
