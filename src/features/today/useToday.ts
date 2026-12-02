import { useDbQuery } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { cardsRepo, contentBatch, savedRepo, thingsRepo } from '@/data/learning';
import { settingsRepo } from '@/data/settings';
import { isBackAtIt } from '@/domain/coach';
import { planWeekNumber, summarize, type Habit, type HabitWeek } from '@/domain/habits';
import { todaysQueue } from '@/domain/review';
import { pickThree } from '@/domain/things';
import { today, weekdayName } from '@/domain/time';
import { featureStates } from '@/domain/unlocks';
import { appClock } from '@/services/clock';

export interface TodayHabit {
  habit: Habit;
  week: HabitWeek;
  loggedToday: boolean;
  backAtIt: boolean;
  /** Nothing left to do for this habit today: logged, or the week is already met. */
  settled: boolean;
}

export interface TodayExtra {
  key: 'things' | 'review';
  title: string;
  detail: string;
  settled: boolean;
}

export function useToday() {
  return useDbQuery(() => {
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
        return {
          habit,
          week,
          loggedToday,
          backAtIt: loggedToday && isBackAtIt(habit.id, reps, date),
          settled: loggedToday || week.met || week.target === 0,
        };
      })
      .filter((i) => i.week.target > 0 || i.loggedToday);

    const states = featureStates({
      installedOn: settingsRepo.get('installedOn'),
      firstSaveOn: savedRepo.firstSaveOn(),
      today: date,
    });
    const extras: TodayExtra[] = [];
    if (states.threeThings.available) {
      const picks = pickThree(contentBatch.items, settingsRepo.get('interests'), date);
      const done = thingsRepo
        .doneOn(date)
        .filter((id) => picks.some((p) => p.thing.id === id)).length;
      extras.push({
        key: 'things',
        title: '3 things',
        detail: `${done} of ${picks.length}`,
        settled: done >= picks.length,
      });
    }
    if (states.review.available) {
      const due = todaysQueue(cardsRepo.all(), appClock.now(), cardsRepo.doneToday(date)).length;
      extras.push({
        key: 'review',
        title: 'Review',
        detail: due ? `${due} cards` : 'done',
        settled: due === 0,
      });
    }

    return {
      date,
      weekday: weekdayName(date),
      weekNumber: planWeekNumber(all, date),
      items,
      extras,
      remaining: items.filter((i) => !i.settled).length + extras.filter((e) => !e.settled).length,
      summary,
    };
  });
}
