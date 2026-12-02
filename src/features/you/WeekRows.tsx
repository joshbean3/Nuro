import { StyleSheet, View } from 'react-native';

import { areaLabel, todayCopy } from '@/copy/today';
import type { Habit, HabitWeek } from '@/domain/habits';
import { color, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';

/** Weekly rows: one branch per habit, one bud per rep (FRAMEWORK §11 week view). */
export function WeekRows({ rows }: { rows: { habit: Habit; week: HabitWeek }[] }) {
  return (
    <View style={styles.list}>
      {rows.map(({ habit, week }) => (
        <View
          key={habit.id}
          style={styles.row}
          accessible
          accessibilityLabel={`${habit.title}: ${week.done} of ${week.target} this week${
            week.repaired ? ', covered rest day' : ''
          }`}
        >
          <View style={styles.head}>
            <Text variant="headline">{habit.title}</Text>
            <Text variant="label" color="textMuted">
              {todayCopy.progress(areaLabel[habit.area], week.done, week.target)}
            </Text>
          </View>
          <View style={styles.branch}>
            <View style={styles.line} />
            {Array.from({ length: week.target }, (_, i) => (
              <View key={i} style={[styles.bud, i < week.done && styles.budDone]} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.xl },
  row: { gap: space.sm },
  head: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: space.sm,
  },
  branch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 24,
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: color.textMuted,
    opacity: 0.6,
  },
  bud: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: color.text,
    backgroundColor: color.bg,
  },
  budDone: { backgroundColor: color.text },
});
