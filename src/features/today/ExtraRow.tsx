import { Pressable, StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

import type { TodayExtra } from './useToday';

/** A non-habit branch on the stem: 3 Things, Review, Hard Thing. Tapping opens it. */
export function ExtraRow({
  extra,
  isNext,
  label,
  onPress,
}: {
  extra: TodayExtra | { key: string; title: string; detail: string; settled: boolean };
  isNext: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${extra.title}, ${extra.detail}`}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.branch}>
        <View style={styles.twig} />
        <View style={[styles.node, extra.settled && styles.done, isNext && styles.next]} />
      </View>
      <View style={styles.text}>
        <Text variant="title2" color={extra.settled ? 'textMuted' : 'text'}>
          {extra.title}
        </Text>
        <Text variant="label" color={isNext ? 'accentGlow' : 'textMuted'}>
          {`${label} · ${extra.detail}`}
        </Text>
      </View>
    </Pressable>
  );
}

const NODE = 14;
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64, gap: space.md },
  branch: { width: 44, flexDirection: 'row', alignItems: 'center' },
  twig: { width: 24, height: 1.5, backgroundColor: color.textMuted, opacity: 0.6 },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 1.5,
    borderColor: color.textMuted,
    backgroundColor: color.bg,
  },
  done: { backgroundColor: color.textMuted },
  next: { borderColor: color.accentGlow, backgroundColor: color.accentGlow },
  text: { flex: 1, gap: 2 },
});
