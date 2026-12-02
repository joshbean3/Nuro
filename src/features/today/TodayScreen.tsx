import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { coachCopy, rescueCopy } from '@/copy/coach';
import { starterPlan, todayCopy } from '@/copy/today';
import { coachRepo } from '@/data/coach';
import { habitsRepo, logsRepo } from '@/data/habits';
import { DEFAULT_WEEKLY_TARGET } from '@/domain/habits';
import { addDays } from '@/domain/time';
import { useCoach } from '@/features/coach/useCoach';
import { ThingsSection } from '@/features/things/ThingsSection';
import { appClock } from '@/services/clock';
import { haptic } from '@/services/haptics';
import { color, space } from '@/theme/tokens';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { Text } from '@/ui/Text';

import { ExtraRow } from './ExtraRow';
import { HabitRow } from './HabitRow';
import { useToday, type TodayExtra, type TodayHabit } from './useToday';

const EXTRA_ROUTE = { review: '/review-session', hard: '/hard-thing' } as const;
const EXTRA_LABEL = {
  things: 'Watch · Newsletter · Read',
  review: 'Recall',
  hard: '1 Hard Thing',
} as const;

export function TodayScreen() {
  const t = useToday();
  const coach = useCoach();
  const next = t.items.find((i) => !i.settled);
  const nextExtra: TodayExtra | undefined = next ? undefined : t.extras.find((e) => !e.settled);
  // Pop-up policy (review doc §7): at most one unsolicited card. Priority: form check, rescue, earn back.
  const card: 'coach' | 'rescue' | 'earnBack' | null = coach.formDue
    ? 'coach'
    : coach.rescue[0]
      ? 'rescue'
      : t.summary.earnBackOpen && t.summary.earnBackOpen.repsNeeded > 0
        ? 'earnBack'
        : null;
  const rescue = card === 'rescue' ? coach.rescue[0] : undefined;
  const openExtra = (e: TodayExtra) => router.push(EXTRA_ROUTE[e.key]);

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
        ) : nextExtra ? (
          <Button label={`Open: ${nextExtra.title}`} onPress={() => openExtra(nextExtra)} />
        ) : !t.thingsSettled ? null : (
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

      {card === 'coach' ? (
        <Card>
          <Text variant="headline">{coachCopy.cardTitle}</Text>
          <Text color="textMuted">{coachCopy.cardBody}</Text>
          <Button label={coachCopy.cardCta} onPress={() => router.push('/coach')} />
        </Card>
      ) : null}

      {rescue ? (
        <Card>
          <Text variant="headline">{rescueCopy.title(rescue.title)}</Text>
          <Text color="textMuted">{rescueCopy.body}</Text>
          <Button
            kind="secondary"
            label={rescueCopy.shrink}
            onPress={() => {
              habitsRepo.update(rescue.id, { weeklyTarget: Math.max(1, rescue.weeklyTarget - 1) });
              coachRepo.dismissRescue(rescue.id, addDays(t.date, 6));
              haptic('repairApplied');
            }}
          />
          <Button
            kind="secondary"
            label={rescueCopy.anchor}
            onPress={() => router.push({ pathname: '/habit/[id]', params: { id: rescue.id } })}
          />
          <Button
            kind="ghost"
            label={rescueCopy.pause}
            onPress={() => {
              habitsRepo.update(rescue.id, { pausedFrom: t.date, pausedUntil: addDays(t.date, 6) });
              haptic('repairApplied');
            }}
          />
          <Button
            kind="ghost"
            label={rescueCopy.dismiss}
            onPress={() => coachRepo.dismissRescue(rescue.id, addDays(t.date, 6))}
          />
        </Card>
      ) : null}

      {card === 'earnBack' && t.summary.earnBackOpen ? (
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
        {t.extras.map((e) => (
          <ExtraRow
            key={e.key}
            extra={e}
            label={EXTRA_LABEL[e.key]}
            isNext={e === nextExtra}
            onPress={() => openExtra(e)}
          />
        ))}
      </View>

      <Text variant="hand" color="textMuted">
        {t.remaining > 0 ? todayCopy.dotsHint : todayCopy.doneNote}
      </Text>

      <ThingsSection />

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
