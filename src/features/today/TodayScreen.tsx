import { StyleSheet, View } from 'react-native';

import { starterPlan, todayCopy } from '@/copy/today';
import { habitsRepo, logsRepo } from '@/data/habits';
import { DEFAULT_WEEKLY_TARGET } from '@/domain/habits';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { color, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { HabitRow } from './HabitRow';
import { useToday, type TodayHabit } from './useToday';

export function TodayScreen() {
  const t = useToday();
  const next = t.items.find((i) => !i.settled);

  const toggle = (item: TodayHabit) => {
    if (item.loggedToday) {
      logsRepo.unlog(item.habit.id, t.date);
      return;
    }
    logsRepo.log(item.habit.id, appClock);
    const hitsTarget = item.week.done + 1 === item.week.target;
    const lastOne = t.remaining === 1 && !item.settled;
    haptic(lastOne ? 'doneForToday' : hitsTarget ? 'weeklyTargetHit' : 'repLogged');
  };

  if (t.items.length === 0) {
    return (
      <Screen>
        <Text variant="label" color="textMuted">
          {todayCopy.weekLabel(t.weekday, t.weekNumber)}
        </Text>
        <Text variant="largeTitle">{todayCopy.emptyTitle}</Text>
        <Card>
          <Text color="textMuted">{todayCopy.emptyBody}</Text>
          <Button
            label={todayCopy.starterCta}
            onPress={() => {
              starterPlan.forEach((p) =>
                habitsRepo.create({ ...p, weeklyTarget: DEFAULT_WEEKLY_TARGET }, t.date),
              );
              haptic('select');
            }}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        next ? (
          <Button label={todayCopy.logNext(next.habit.title)} onPress={() => toggle(next)} />
        ) : (
          <View style={styles.done}>
            <Text variant="headline" color="accentGlow">
              {todayCopy.doneCta}
            </Text>
          </View>
        )
      }
    >
      <Text variant="label" color="textMuted">
        {todayCopy.weekLabel(t.weekday, t.weekNumber)}
      </Text>
      <Text variant="largeTitle" accessibilityRole="header">
        {t.remaining > 0 ? todayCopy.remaining(t.remaining) : todayCopy.doneTitle}
      </Text>

      {t.summary.earnBackOpen && t.summary.earnBackOpen.repsNeeded > 0 ? (
        <Card>
          <Text color="textMuted">{todayCopy.earnBack(t.summary.earnBackOpen.repsNeeded)}</Text>
        </Card>
      ) : null}

      <View style={styles.stem}>
        <View style={styles.trunk} />
        {t.items.map((item) => (
          <HabitRow
            key={item.habit.id}
            item={item}
            isNext={item === next}
            onPress={() => toggle(item)}
          />
        ))}
      </View>

      <Text variant="hand" color="textMuted">
        {t.remaining > 0 ? todayCopy.dotsHint : todayCopy.doneNote}
      </Text>

      <View style={styles.stats}>
        {t.summary.lifetimeReps > 0 ? (
          <Text variant="label" color="textMuted">
            {todayCopy.lifetimeReps(t.summary.lifetimeReps)}
          </Text>
        ) : null}
        {t.summary.weeksOnTarget > 0 ? (
          <Text variant="label" color="textMuted">
            {todayCopy.weeksOnTarget(t.summary.weeksOnTarget)}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stem: { paddingLeft: 0, paddingVertical: space.sm },
  trunk: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 1.5,
    backgroundColor: color.textMuted,
    opacity: 0.6,
  },
  stats: { flexDirection: 'row', gap: space.lg, flexWrap: 'wrap' },
  done: { minHeight: 56, alignItems: 'center', justifyContent: 'center' },
});
