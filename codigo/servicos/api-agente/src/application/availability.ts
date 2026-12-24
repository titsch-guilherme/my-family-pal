import { monthOf, nextMonthStart } from '../domain/limits.ts';
import type { AvailabilityReader } from '../ports/availability-reader.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { UsageRepository } from '../ports/usage-repository.ts';

export interface AvailabilityDeps {
  readonly usage: UsageRepository;
  readonly clock: Clock;
  /** Monthly limit of a family, in millionths of a dollar (RNF-CUSTOS-006). */
  readonly monthlyFamilyCost: number;
  /** `false`: no model configured in this environment, so nobody gets an answer. */
  readonly hasModel: boolean;
}

/** Monthly limit before `unavailable` (RN-IA-CONVERSA-023). The team pause comes with its own command. */
export const createAvailabilityReader = ({ usage, clock, monthlyFamilyCost, hasModel }: AvailabilityDeps): AvailabilityReader => ({
  read: async (_userId, member) => {
    const now = clock.now();
    if ((await usage.familyCost(member.familyId, monthOf(now))) >= monthlyFamilyCost) return { state: 'limit_reached', resetsOn: nextMonthStart(now) };
    return { state: hasModel ? 'available' : 'unavailable' };
  },
});
