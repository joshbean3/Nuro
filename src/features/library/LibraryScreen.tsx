import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { INTERESTS, libraryCopy as c } from '@/copy/learning';
import { useDbQuery } from '@/data/changes';
import { cardsRepo, contentBatch, savedRepo, thingsRepo } from '@/data/learning';
import { settingsRepo } from '@/data/settings';
import { canAddCard } from '@/domain/plus';
import { pickThree } from '@/domain/things';
import { today } from '@/domain/time';
import { featureStates } from '@/domain/unlocks';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { purchases } from '@/services/purchases';
import { space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

export function useLibrary() {
  return useDbQuery(() => {
    const date = today(appClock);
    const interests = settingsRepo.get('interests');
    const states = featureStates({
      installedOn: settingsRepo.get('installedOn'),
      firstSaveOn: savedRepo.firstSaveOn(),
      today: date,
    });
    const picks = pickThree(contentBatch.items, interests, date);
    const done = thingsRepo.doneOn(date);
    return {
      date,
      interests,
      available: states.threeThings.available,
      picks,
      done,
      saved: savedRepo.all(),
    };
  });
}

export function LibraryScreen() {
  const m = useLibrary();
  const label = INTERESTS.reduce<Record<string, string>>(
    (a, i) => ({ ...a, [i.value]: i.label }),
    {},
  );

  if (!m.available) {
    return (
      <Screen>
        <Text variant="label" color="textMuted">
          {c.label}
        </Text>
        <Text variant="largeTitle">{c.title}</Text>
        <Card>
          <Text color="textMuted">{c.arrives}</Text>
        </Card>
      </Screen>
    );
  }

  if (m.interests.length === 0) {
    return <InterestPicker />;
  }

  const allDone = m.picks.every((p) => m.done.includes(p.thing.id));

  return (
    <Screen>
      <Text variant="label" color="textMuted">
        {c.label}
      </Text>
      <Text variant="largeTitle" accessibilityRole="header">
        {allDone ? c.doneAll : c.title}
      </Text>
      {m.picks.map(({ thing, matched }) => {
        const done = m.done.includes(thing.id);
        const saved = savedRepo.isSaved(thing.id);
        return (
          <Card key={thing.id} style={done ? styles.dim : undefined}>
            <Text variant="label" color="accentGlow">
              {`${c.kind[thing.kind]} · ${c.minutes(thing.minutes)} · ${c.evidence[thing.evidence]}${
                thing.sample ? ` · ${c.sample}` : ''
              }`}
            </Text>
            <Text variant="title2">{thing.title}</Text>
            <Text variant="footnote" color="textMuted">
              {thing.source}
            </Text>
            <Text variant="hand" color="textMuted">
              {c.why(matched ? (label[matched] ?? matched).toLowerCase() : null)}
            </Text>
            <View style={styles.row}>
              {thing.url ? (
                <View style={styles.flex}>
                  <Button
                    kind="secondary"
                    label={c.open}
                    onPress={() => void Linking.openURL(thing.url!)}
                  />
                </View>
              ) : null}
              <View style={styles.flex}>
                <Button
                  kind={done ? 'ghost' : 'primary'}
                  label={done ? '✓' : c.done}
                  disabled={done}
                  onPress={() => {
                    thingsRepo.markDone(thing.id, m.date);
                    haptic('thingDone');
                  }}
                />
              </View>
              <View style={styles.flex}>
                <Button
                  kind="ghost"
                  label={saved ? c.saved : c.save}
                  disabled={saved}
                  onPress={() =>
                    canAddCard(purchases.hasPlus(), cardsRepo.count())
                      ? router.push({ pathname: '/save/[itemId]', params: { itemId: thing.id } })
                      : router.push('/paywall')
                  }
                />
              </View>
            </View>
          </Card>
        );
      })}
      <Text variant="hand" color="textMuted">
        {c.cap}
      </Text>
      {m.saved.length ? (
        <>
          <Text variant="label" color="textMuted">
            {c.savedTitle}
          </Text>
          {m.saved.map((s) => (
            <View key={s.id} style={styles.saved}>
              <Text variant="headline">{s.title}</Text>
              <Text variant="callout" color="textMuted">
                {s.why}
              </Text>
            </View>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

function InterestPicker() {
  const picked = useDbQuery(() => settingsRepo.get('interests'));
  return (
    <InterestPickerView
      initial={picked}
      onDone={(list) => {
        settingsRepo.set('interests', list);
        haptic('select');
      }}
    />
  );
}

function InterestPickerView({
  initial,
  onDone,
}: {
  initial: string[];
  onDone: (l: string[]) => void;
}) {
  const [list, setList] = useState<string[]>(initial);
  return (
    <Screen
      footer={
        <Button label={c.pickCta} disabled={list.length === 0} onPress={() => onDone(list)} />
      }
    >
      <Text variant="largeTitle">{c.pickTitle}</Text>
      <Text color="textMuted">{c.pickBody}</Text>
      <Chips
        options={INTERESTS}
        selected={list}
        onToggle={(v) => setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  dim: { opacity: 0.6 },
  row: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  flex: { flex: 1 },
  saved: { gap: 2, paddingVertical: space.xs },
});
