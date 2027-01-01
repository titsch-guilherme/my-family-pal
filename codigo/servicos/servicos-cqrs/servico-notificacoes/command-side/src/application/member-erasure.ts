import type { FamilyErasureOptions } from '@mfp/service-kit/data-erasure';
import type { ReminderStore } from '../ports/reminder-store.ts';

/** The id of a reminder of a chore has whose turn it is, between `~` (ADR-0089); the key of what was sent has the same id. */
const isOfTheirTurn = (SK: string, memberId: string): boolean => /^(REMINDER|SENT)#/.test(SK) && (SK.split('#')[1] ?? '').split('~').includes(memberId);

/**
 * What goes when a member leaves the family (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010): the reminders of their own turns, and the
 * ones already over that had them among the people. One still to come is asked for again without them when they leave, and
 * only reaches who is in the family. Their `MEMBER#` stays, with two ids and no account: it is what keeps a late event from
 * bringing them back.
 */
export const memberErasure = (reminders: Pick<ReminderStore, 'members'>, now: () => Date): Required<Pick<FamilyErasureOptions, 'beforeMember' | 'withoutMember'>> => ({
  // This service has no directory of the family to tell who is in it: that is one item for each member.
  beforeMember: async (familyId, memberId) => {
    if ((await reminders.members(familyId)).some((m) => m.memberId === memberId && m.active)) throw new Error('The member is still active in the family: nothing was erased.');
  },
  withoutMember: (item, memberId) => {
    if (isOfTheirTurn(item.SK, memberId)) return undefined;
    if (!item.SK.startsWith('REMINDER#')) return item;
    const { recipientMemberIds, fireAt } = item as unknown as { readonly recipientMemberIds: ReadonlyArray<string>; readonly fireAt: string };
    return recipientMemberIds.includes(memberId) && Date.parse(fireAt) <= now().getTime() ? undefined : item;
  },
});
