import { useMemo } from 'react';

import { useDbVersion } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { planWeekNumber, summarize, type Habit, type HabitWeek } from '@/domain/habits';
import { today, weekdayName } from '@/domain/time';
import { appClock } from '@/services/clock';

export interface TodayHabit {
  habit: Habit;
  week: HabitWeek;
  loggedToday: boolean;
  /** Nothing left to do for this habit today: logged, or the week is already met. */
  settled: boolean;
}

export function useToday() {
  const version = useDbVersion();
  return useMemo(() => {
    const date = today(appClock);
    const all = habitsRepo.all();
    const active = all.filter((h) => !h.archivedOn);
    const reps = logsRepo.all();
    const summary = summarize(all, reps, date);
    const byId = new Map(summary.current.habits.map((w) => [w.habitId, w]));
    const items: TodayHabit[] = active
      .map((habit) => {
        const week = byId.get(habit.id)!;
        const loggedToday = reps.some((r) => r.habitId === habit.id && r.date === date);
        return { habit, week, loggedToday, settled: loggedToday || week.met || week.target === 0 };
      })
      .filter((i) => i.week.target > 0 || i.loggedToday);
    return {
      date,
      weekday: weekdayName(date),
      weekNumber: planWeekNumber(all, date),
      items,
      remaining: items.filter((i) => !i.settled).length,
      summary,
      version,
    };
  }, [version]);
}
