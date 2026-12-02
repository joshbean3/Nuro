import { router } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Divider } from '@/ui/Divider';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { isAnimalStudy } from './schema';
import { getStudy } from './studies';

const GRADE_WORD: Record<string, string> = {
  S: 'Strong evidence',
  M: 'Moderate evidence',
  P: 'Preliminary evidence',
  C: 'Contested',
  N: 'Tested and did not hold up',
  H: 'Historical source',
};

/** Full citation sheet opened from any StudyBadge. */
export function StudyDetail({ id }: { id: string }) {
  const s = getStudy(id);
  if (!s) {
    return (
      <Screen>
        <Text variant="title2">Study not found</Text>
      </Screen>
    );
  }
  return (
    <Screen footer={<Button kind="secondary" label="Close" onPress={() => router.back()} />}>
      <Text variant="label" color="textMuted">
        {`${s.type} · ${s.year}${isAnimalStudy(s) ? ' · Animal study' : ''}`}
      </Text>
      <Text variant="title2">{s.oneLiner}</Text>
      <Text color="textMuted">{s.finding}</Text>
      {s.number ? (
        <View style={styles.block}>
          <Text variant="label" color="textMuted">
            Key number
          </Text>
          <Text variant="headline">{s.number}</Text>
        </View>
      ) : null}
      {s.n ? (
        <View style={styles.block}>
          <Text variant="label" color="textMuted">
            Who was studied
          </Text>
          <Text>{String(s.n)}</Text>
        </View>
      ) : null}
      <View style={styles.block}>
        <Text variant="label" color="textMuted">
          Strength
        </Text>
        <Text>{GRADE_WORD[s.grade] ?? s.grade}</Text>
      </View>
      {s.caveat ? (
        <View style={styles.block}>
          <Text variant="label" color="textMuted">
            Keep in mind
          </Text>
          <Text>{s.caveat}</Text>
        </View>
      ) : null}
      <Divider />
      <Text variant="footnote" color="textMuted">
        {s.citation}
      </Text>
      {s.doi ? (
        <Button
          kind="ghost"
          label="Open the paper"
          onPress={() => void Linking.openURL(`https://doi.org/${s.doi}`)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({ block: { gap: space.xs } });
