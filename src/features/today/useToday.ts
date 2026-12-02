import { useDbQuery } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { hardRepo } from '@/data/hardThings';
import { cardsRepo, savedRepo } from '@/data/learning';
import { thingsRepo } from '@/data/things';
import { settingsRepo } from '@/data/settings';
import { isBackAtIt } from '@/domain/coach';
import { hardThingDueToday, themeSpec, type HardTheme } from '@/domain/hardThing';
import { planWeekNumber, summarize, type Habit, type HabitWeek } from '@/domain/habits';
import { todaysQueue } from '@/domain/review';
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
  key: 'review' | 'hard';
  title: string;
  detail: string;
  settled: boolean;
}

const hardTitle: Record<HardTheme, string> = {
  stillness: 'Stillness, 10 min',
  longRead: 'Long read',
  writeItOut: 'Write it out',
  learnRep: 'Learn a rep',
  hardQuestion: 'Ask a hard question',
  offline: 'Offline block',
  physicalEdge: 'Physical edge',
};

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
    if (states.hardThing.available) {
      const done = hardRepo.doneDates();
      const theme = settingsRepo.get('hardTheme') as HardTheme | null;
      const dueToday = hardThingDueToday(done, settingsRepo.get('hardPerWeek'), date);
      const doneToday = done.includes(date);
      if (dueToday || doneToday) {
        const mins = theme ? themeSpec(theme).minutes : null;
        extras.push({
          key: 'hard',
          title: theme ? hardTitle[theme] : 'Pick your Hard Thing',
          detail: doneToday ? 'done' : mins ? `${mins} min` : 'today',
          settled: doneToday,
        });
      }
    }
    // Today's 3 render as their own section; they count as one small thing until all are done.
    let thingsSettled = true;
    if (states.threeThings.available) {
      const items = thingsRepo.itemsOn(date);
      const done = thingsRepo.doneOn(date).filter((id) => items.some((i) => i.id === id)).length;
      thingsSettled = items.length > 0 && done >= items.length;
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
      thingsSettled,
      remaining:
        items.filter((i) => !i.settled).length +
        extras.filter((e) => !e.settled).length +
        (thingsSettled ? 0 : 1),
      summary,
    };
  });
}
