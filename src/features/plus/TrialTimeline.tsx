import { StyleSheet, View } from 'react-native';

import { plusCopy } from '@/copy/plus';
import { color, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

export function TrialTimeline() {
  return (
    <View style={styles.list}>
      {plusCopy.steps.map((s, i) => (
        <View key={s.when} style={styles.row}>
          <View style={styles.rail}>
            <View style={[styles.dot, i === 0 && styles.dotNow]} />
            {i < plusCopy.steps.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={styles.text}>
            <Text variant="label" color={i === 0 ? 'accentGlow' : 'textMuted'}>
              {s.when}
            </Text>
            <Text>{s.what}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 0 },
  row: { flexDirection: 'row', gap: space.md, minHeight: 72 },
  rail: { width: 16, alignItems: 'center' },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: color.text,
    marginTop: 4,
  },
  dotNow: { backgroundColor: color.accentGlow, borderColor: color.accentGlow },
  line: { flex: 1, width: 1.5, backgroundColor: color.line },
  text: { flex: 1, gap: 2, paddingBottom: space.lg },
});
