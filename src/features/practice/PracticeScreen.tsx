import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { practiceCopy as c, reviewCopy as rc } from '@/copy/learning';
import { areaLabel, todayCopy } from '@/copy/today';
import { useDbQuery } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { cardsRepo, savedRepo } from '@/data/learning';
import { MAX_BUILDING_HABITS, summarize } from '@/domain/habits';
import { todaysQueue } from '@/domain/review';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { color, radius, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

export function PracticeScreen() {
  const [tab, setTab] = useState<'habits' | 'review'>('habits');
  const m = useDbQuery(() => {
    const date = today(appClock);
    const all = habitsRepo.all();
    const summary = summarize(all, logsRepo.all(), date);
    const weekById = new Map(summary.current.habits.map((w) => [w.habitId, w]));
    return {
      habits: all
        .filter((h) => !h.archivedOn)
        .map((h) => ({ habit: h, week: weekById.get(h.id)! })),
      due: todaysQueue(cardsRepo.all(), appClock.now(), cardsRepo.doneToday(date)).length,
      hasCards: savedRepo.firstSaveOn() !== null,
      date,
    };
  });

  return (
    <Screen>
      <Text variant="largeTitle" accessibilityRole="header">
        {c.title}
      </Text>
      <View style={styles.segment} accessibilityRole="tablist">
        {(['habits', 'review'] as const).map((k) => (
          <Pressable
            key={k}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === k }}
            onPress={() => setTab(k)}
            style={[styles.seg, tab === k && styles.segOn]}
          >
            <Text variant="headline" color={tab === k ? 'onAccent' : 'textMuted'}>
              {k === 'habits' ? c.habits : c.review}
            </Text>
          </Pressable>
        ))}
      </View>

      {tab === 'habits' ? (
        <>
          {m.habits.map(({ habit, week }) => (
            <Pressable
              key={habit.id}
              accessibilityRole="button"
              accessibilityHint={c.edit}
              onPress={() => router.push({ pathname: '/habit/[id]', params: { id: habit.id } })}
            >
              <Card>
                <Text variant="title2">{habit.title}</Text>
                <Text variant="label" color="textMuted">
                  {todayCopy.progress(
                    areaLabel[habit.area],
                    week?.done ?? 0,
                    week?.target ?? habit.weeklyTarget,
                  )}
                  {habit.pausedUntil && habit.pausedUntil >= m.date
                    ? ` · ${c.paused(habit.pausedUntil)}`
                    : ''}
                </Text>
                {habit.anchor ? (
                  <Text variant="footnote" color="textMuted">{`After ${habit.anchor}`}</Text>
                ) : null}
              </Card>
            </Pressable>
          ))}
          {m.habits.length < MAX_BUILDING_HABITS ? (
            <Button
              kind="secondary"
              label={c.add}
              onPress={() => router.push({ pathname: '/habit/[id]', params: { id: 'new' } })}
            />
          ) : (
            <Text variant="footnote" color="textMuted">
              {c.max}
            </Text>
          )}
        </>
      ) : m.hasCards ? (
        <Card>
          <Text variant="title2">{m.due ? rc.count(m.due) : rc.none}</Text>
          {m.due ? <Button label={rc.start(m.due)} onPress={() => router.push('/review')} /> : null}
        </Card>
      ) : (
        <Card>
          <Text color="textMuted">{rc.arrives}</Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    backgroundColor: color.bgRaised,
    borderRadius: radius.pill,
    padding: 4,
  },
  seg: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segOn: { backgroundColor: color.accentGlow },
  gap: { gap: space.sm },
});
