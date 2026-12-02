import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { color, radius, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

import { assertShippable, badgePrefix, resolveBadge } from './studies';

/** The only way to render a citation (CLAUDE.md science rules). Tap opens the full study. */
export function StudyBadge({ id }: { id: string }) {
  const res = resolveBadge(id);
  assertShippable(res, __DEV__);

  if (res.kind === 'unknown') {
    return (
      <View style={[styles.badge, styles.bad]}>
        <Text variant="label" color="danger">{`UNKNOWN STUDY ${id}`}</Text>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Study: ${res.label}${res.animal ? ', animal study' : ''}. Opens the citation.`}
      onPress={() => router.push({ pathname: '/study/[id]', params: { id } })}
      style={styles.row}
    >
      <View style={[styles.badge, res.kind === 'unverified' && styles.bad]}>
        <Text variant="label" color={res.kind === 'unverified' ? 'danger' : 'textMuted'}>
          {`${res.kind === 'unverified' ? 'UNVERIFIED' : badgePrefix(res.study)} · ${res.label}`}
        </Text>
      </View>
      {res.animal ? (
        <View style={styles.badge}>
          <Text variant="label" color="accentGlow">
            Animal study
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
    minHeight: 44,
    alignItems: 'center',
  },
  badge: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
  },
  bad: { borderColor: color.danger },
});
