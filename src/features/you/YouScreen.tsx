import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { youCopy } from '@/copy/you';
import { useDbVersion } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { hardRepo } from '@/data/hardThings';
import { summarize } from '@/domain/habits';
import { computeMap } from '@/domain/map';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { PracticeMap } from './PracticeMap';
import { WeekRows } from './WeekRows';

export function YouScreen() {
  const version = useDbVersion();
  const model = useMemo(() => {
    const date = today(appClock);
    const habits = habitsRepo.all();
    const reps = logsRepo.all();
    const summary = summarize(habits, reps, date);
    const active = habits.filter((h) => !h.archivedOn);
    const weekById = new Map(summary.current.habits.map((w) => [w.habitId, w]));
    return {
      map: computeMap(habits, reps, date, hardRepo.asAreaReps()),
      summary,
      rows: active
        .map((habit) => ({ habit, week: weekById.get(habit.id)! }))
        .filter((r) => r.week.target > 0),
      version,
    };
  }, [version]);

  return (
    <Screen>
      <Text variant="label" color="textMuted">
        {youCopy.label}
      </Text>
      <Text variant="largeTitle" accessibilityRole="header">
        {youCopy.title}
      </Text>

      <PracticeMap state={model.map} />
      <Text variant="label" color="textMuted" style={styles.center}>
        {youCopy.mapCaption}
      </Text>

      {model.summary.lifetimeReps === 0 ? (
        <Card>
          <Text color="textMuted">{youCopy.empty}</Text>
        </Card>
      ) : (
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text variant="number">{String(model.summary.lifetimeReps)}</Text>
            <Text variant="label" color="textMuted">
              {youCopy.lifetime}
            </Text>
          </View>
          {model.summary.weeksOnTarget > 0 ? (
            <View style={styles.stat}>
              <Text variant="number">{String(model.summary.weeksOnTarget)}</Text>
              <Text variant="label" color="textMuted">
                {youCopy.weeks}
              </Text>
            </View>
          ) : null}
        </View>
      )}

      {model.rows.length ? (
        <>
          <Text variant="label" color="textMuted">
            {youCopy.thisWeek}
          </Text>
          <WeekRows rows={model.rows} />
          <Text variant="hand" color="textMuted">
            {youCopy.budNote}
          </Text>
        </>
      ) : null}

      <Button kind="secondary" label={youCopy.settings} onPress={() => router.push('/settings')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  stats: { flexDirection: 'row', gap: space.xxl },
  stat: { gap: space.xs },
});
