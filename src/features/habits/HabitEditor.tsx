import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';

import { AREA_INFO } from '@/copy/onboarding';
import { practiceCopy as c } from '@/copy/learning';
import { areaLabel } from '@/copy/today';
import { habitsRepo } from '@/data/habits';
import { DEFAULT_WEEKLY_TARGET, FOCUS_AREAS, type FocusArea } from '@/domain/habits';
import { addDays, today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { color, radius, space, type } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Chips } from '@/ui/Chips';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

/** Create or edit a habit. Pausing and retiring never erase reps (no resets). */
export function HabitEditor({ id }: { id: string }) {
  const existing = id === 'new' ? undefined : habitsRepo.get(id);
  const date = today(appClock);
  const [area, setArea] = useState<FocusArea>(existing?.area ?? 'read');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [target, setTarget] = useState(existing?.weeklyTarget ?? DEFAULT_WEEKLY_TARGET);
  const paused = !!existing?.pausedUntil && existing.pausedUntil >= date;

  const save = () => {
    const clean = title.trim() || AREA_INFO[area].tiny[0]!;
    if (existing) habitsRepo.update(existing.id, { area, title: clean, weeklyTarget: target });
    else habitsRepo.create({ area, title: clean, weeklyTarget: target }, date);
    router.back();
  };

  return (
    <Screen
      footer={
        <>
          <Button label={c.save} onPress={save} />
          <Button kind="ghost" label={c.close} onPress={() => router.back()} />
        </>
      }
    >
      <Text variant="label" color="textMuted">
        {c.areaLabel}
      </Text>
      <Chips
        options={FOCUS_AREAS.map((a) => ({ value: a, label: areaLabel[a] }))}
        selected={[area]}
        onToggle={(a) => setArea(a)}
      />
      <Text variant="label" color="textMuted">
        {c.titleLabel}
      </Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder={AREA_INFO[area].tiny[0]}
        placeholderTextColor={color.textFaint}
        style={styles.input}
        maxLength={60}
        accessibilityLabel={c.titleLabel}
      />
      <Chips
        options={AREA_INFO[area].tiny.map((t) => ({ value: t, label: t }))}
        selected={[title]}
        onToggle={(t) => setTitle(t)}
      />
      <View style={styles.stepper}>
        <Button kind="secondary" label="−" onPress={() => setTarget(Math.max(1, target - 1))} />
        <Text variant="title2">{c.target(target)}</Text>
        <Button kind="secondary" label="+" onPress={() => setTarget(Math.min(7, target + 1))} />
      </View>
      {existing ? (
        <View style={styles.gap}>
          {paused ? <Text color="textMuted">{c.paused(existing.pausedUntil!)}</Text> : null}
          <Button
            kind="secondary"
            label={paused ? c.resume : c.pause}
            onPress={() => {
              habitsRepo.update(
                existing.id,
                paused
                  ? { pausedUntil: addDays(date, -1) }
                  : { pausedFrom: date, pausedUntil: addDays(date, 6) },
              );
              router.back();
            }}
          />
          <Button
            kind="ghost"
            label={c.archive}
            onPress={() =>
              Alert.alert(c.archiveTitle, c.archiveBody, [
                { text: c.close, style: 'cancel' },
                {
                  text: c.archive,
                  style: 'destructive',
                  onPress: () => {
                    habitsRepo.update(existing.id, { archivedOn: date });
                    router.back();
                  },
                },
              ])
            }
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    ...type.body,
    color: color.text,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: space.md,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  gap: { gap: space.sm },
});
