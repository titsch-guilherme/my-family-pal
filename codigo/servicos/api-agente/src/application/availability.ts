import { isExceptionInForce, isPauseInForce, longestPause } from '../domain/team-controls.ts';
import { MICRO_USD, monthOf, nextMonthStart } from '../domain/limits.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { TeamControlsReader } from '../ports/team-controls.ts';
import type { UsageRepository } from '../ports/usage-repository.ts';
import type { UsageSettingsReader } from '../ports/usage-settings.ts';

export interface AvailabilityDeps {
  readonly usage: UsageRepository;
  readonly clock: Clock;
  /** Where the monthly limit of a family is (RNF-CUSTOS-006, RF-BKO-USOIA-002). */
  readonly settings: UsageSettingsReader;
  /** Exception to the cap and pauses of the team (RF-BKO-USOIA-003 and -007). */
  readonly controls: TeamControlsReader;
  /** `false`: no model configured in this environment, so nobody gets an answer. */
  readonly hasModel: boolean;
}

/** The team pause, then the monthly limit, then `unavailable` (RN-IA-CONVERSA-023). */
export const createAvailabilityReader = ({ usage, clock, settings, controls, hasModel }: AvailabilityDeps): AvailabilityReader => ({
  read: async (userId, member) => {
    const now = clock.now();
    const [cost, { monthlyCapUsd }, { exception, pauses }] = await Promise.all([
      usage.familyCost(member.familyId, monthOf(now)),
      settings.read(),
      controls.controlsOf(member.familyId, userId),
    ]);
    const pause = longestPause(pauses.filter((each) => isPauseInForce(each, now)));
    if (pause) return { state: 'paused', ...(pause.until ? { until: pause.until } : {}) };
    const capUsd = exception && isExceptionInForce(exception, now) ? exception.monthlyCapUsd : monthlyCapUsd;
    if (cost >= capUsd * MICRO_USD) return { state: 'limit_reached', resetsOn: nextMonthStart(now) };
    return { state: hasModel ? 'available' : 'unavailable' };
  },
});
