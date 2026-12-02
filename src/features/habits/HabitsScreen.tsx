import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { practiceCopy as c } from '@/copy/learning';
import { areaLabel, todayCopy } from '@/copy/today';
import { useDbQuery } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { MAX_BUILDING_HABITS, summarize } from '@/domain/habits';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

/** Habits tab (DECISIONS 021): the plan, weekly progress, add and edit. */
export function HabitsScreen() {
  const m = useDbQuery(() => {
    const date = today(appClock);
    const all = habitsRepo.all();
    const summary = summarize(all, logsRepo.all(), date);
    const weekById = new Map(summary.current.habits.map((w) => [w.habitId, w]));
    return {
      date,
      habits: all.filter((h) => !h.archivedOn).map((h) => ({ habit: h, week: weekById.get(h.id) })),
    };
  });

  return (
    <Screen>
      <Text variant="largeTitle" accessibilityRole="header">
        {c.title}
      </Text>
      <Text color="textMuted">{c.sub}</Text>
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
    </Screen>
  );
}
