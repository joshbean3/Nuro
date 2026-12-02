import { coachRepo } from '@/data/coach';
import { useDbQuery } from '@/data/changes';
import { habitsRepo, logsRepo } from '@/data/habits';
import { cardsRepo, savedRepo } from '@/data/learning';
import { settingsRepo } from '@/data/settings';
import { formCheckDue, needsRescue, proposalFor, srbaiDue, type Proposal } from '@/domain/coach';
import { planWeekNumber, summarize } from '@/domain/habits';
import { addDays, today } from '@/domain/time';
import { featureStates } from '@/domain/unlocks';
import { appClock } from '@/services/clock';

/** Everything the coach surfaces, computed from local data. */
export function useCoach() {
  return useDbQuery(() => {
    const date = today(appClock);
    const all = habitsRepo.all();
    const active = all.filter((h) => !h.archivedOn);
    const reps = logsRepo.all();
    const checks = coachRepo.srbaiChecks();
    const states = featureStates({
      installedOn: settingsRepo.get('installedOn'),
      firstSaveOn: savedRepo.firstSaveOn(),
      today: date,
    });
    const dismissed = coachRepo.dismissals();
    const proposals: Proposal[] = active
      .map((h) =>
        proposalFor(h, reps, checks, date, coachRepo.avgDifficulty(h.id, addDays(date, -13))),
      )
      .filter((p): p is Proposal => p !== null);
    const summary = summarize(all, reps, date);
    return {
      date,
      habits: active,
      summary,
      weekNumber: planWeekNumber(all, date),
      formDue: formCheckDue(coachRepo.lastCheckDate(), date, states.coach.available),
      srbaiDue: active.filter((h) => srbaiDue(h, checks, date)),
      proposals,
      rescue: active.filter((h) => needsRescue(h, reps, date, dismissed.get(h.id) ?? null)),
      reviewedThisWeek: cardsRepo.doneToday(date).news + cardsRepo.doneToday(date).reviews,
    };
  });
}
