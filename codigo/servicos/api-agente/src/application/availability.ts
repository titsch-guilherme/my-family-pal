import { MICRO_USD, monthOf, nextMonthStart } from '../domain/limits.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { UsageRepository } from '../ports/usage-repository.ts';
import type { UsageSettingsReader } from '../ports/usage-settings.ts';

export interface AvailabilityDeps {
  readonly usage: UsageRepository;
  readonly clock: Clock;
  /** Where the monthly limit of a family is (RNF-CUSTOS-006, RF-BKO-USOIA-002). */
  readonly settings: UsageSettingsReader;
  /** `false`: no model configured in this environment, so nobody gets an answer. */
  readonly hasModel: boolean;
}

/** Monthly limit before `unavailable` (RN-IA-CONVERSA-023). The team pause comes with its own command. */
export const createAvailabilityReader = ({ usage, clock, settings, hasModel }: AvailabilityDeps): AvailabilityReader => ({
  read: async (_userId, member) => {
    const now = clock.now();
    const [cost, { monthlyCapUsd }] = await Promise.all([usage.familyCost(member.familyId, monthOf(now)), settings.read()]);
    if (cost >= monthlyCapUsd * MICRO_USD) return { state: 'limit_reached', resetsOn: nextMonthStart(now) };
    return { state: hasModel ? 'available' : 'unavailable' };
  },
});
