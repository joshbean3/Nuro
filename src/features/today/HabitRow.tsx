import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { rescueCopy } from '@/copy/coach';
import { areaLabel, todayCopy } from '@/copy/today';
import { color, motion, space } from '@/theme/tokens';
import { Text } from '@/ui/Text';
import { useReduceMotion } from '@/ui/useReduceMotion';

import type { TodayHabit } from './useToday';

type Props = { item: TodayHabit; isNext: boolean; onPress: () => void };

/** One branch on the Today stem: node, practice, weekly buds (FRAMEWORK §12 Stem layout). */
export function HabitRow({ item, isNext, onPress }: Props) {
  const { habit, week, loggedToday } = item;
  const reduceMotion = useReduceMotion();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!loggedToday) return;
    scale.value = reduceMotion
      ? withTiming(1, { duration: motion.fast })
      : withSequence(withSpring(1.35, motion.spring), withSpring(1, motion.spring));
  }, [loggedToday, reduceMotion, scale]);

  const nodeStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const status = item.backAtIt
    ? rescueCopy.backAtIt
    : loggedToday
      ? todayCopy.doneToday
      : week.met
        ? todayCopy.weekMet
        : null;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ checked: loggedToday }}
      accessibilityLabel={`${habit.title}. ${areaLabel[habit.area]}, ${week.done} of ${week.target} this week.${
        loggedToday ? ' Done today.' : ''
      }`}
      accessibilityHint={loggedToday ? 'Undo today' : 'Log a rep for today'}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.branch}>
        <View style={styles.twig} />
        <Animated.View
          style={[
            styles.node,
            loggedToday && styles.nodeDone,
            isNext && styles.nodeNext,
            nodeStyle,
          ]}
        />
      </View>
      <View style={styles.text}>
        <Text variant="title2" color={loggedToday ? 'textMuted' : 'text'}>
          {habit.title}
        </Text>
        <Text variant="label" color={isNext ? 'accentGlow' : 'textMuted'}>
          {todayCopy.progress(areaLabel[habit.area], week.done, week.target) +
            (status ? ` · ${status}` : '')}
        </Text>
      </View>
      <View style={styles.dots} accessibilityElementsHidden>
        {Array.from({ length: week.target }, (_, i) => (
          <View key={i} style={[styles.dot, i < week.done && styles.dotDone]} />
        ))}
      </View>
    </Pressable>
  );
}

const NODE = 18;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 72, gap: space.md },
  branch: { width: 44, flexDirection: 'row', alignItems: 'center' },
  twig: { width: 22, height: 1.5, backgroundColor: color.textMuted, opacity: 0.6 },
  node: {
    width: NODE,
    height: NODE,
    borderRadius: NODE / 2,
    borderWidth: 1.5,
    borderColor: color.text,
    backgroundColor: color.bg,
  },
  nodeDone: { backgroundColor: color.text },
  nodeNext: {
    borderColor: color.accentGlow,
    backgroundColor: color.accentGlow,
    shadowColor: color.accentGlow,
    shadowOpacity: 0.6,
    shadowRadius: 8,
  },
  text: { flex: 1, gap: 2 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: color.textMuted,
  },
  dotDone: { backgroundColor: color.text, borderColor: color.text },
});
