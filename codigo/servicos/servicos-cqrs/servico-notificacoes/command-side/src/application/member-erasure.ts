import type { FamilyErasureOptions } from '@mfp/service-kit/data-erasure';
import type { Reminder } from '../domain/reminder.ts';
import type { ReminderStore } from '../ports/reminder-store.ts';

/** The id of a reminder of a chore has whose turn it is, between `~` (ADR-0089); the key of what was sent has the same id. */
const isOfTheirTurn = (SK: string, memberId: string): boolean => /^(REMINDER|SENT)#/.test(SK) && (SK.split('#')[1] ?? '').split('~').includes(memberId);

/**
 * What goes when a member leaves the family (RN-IDF-FAMILIA-008, RN-IDF-AUTH-010): the reminders of their own turns, and the
 * ones already over that had them among the people. One still to come stays: it is asked for again without them when they
 * leave, or cancelled, and only reaches who is in the family. So does one of a turn of theirs given to somebody else, which
 * keeps the key (DEC-2742, item 1). Their `MEMBER#` stays, with two ids and no account: it is what keeps a late event from
 * bringing them back.
 */
export const memberErasure = (reminders: Pick<ReminderStore, 'members'>, now: () => Date): Required<Pick<FamilyErasureOptions, 'beforeMember' | 'withoutMember'>> => ({
  // This service has no directory of the family to tell who is in it: that is one item for each member.
  beforeMember: async (familyId, memberId) => {
    if ((await reminders.members(familyId)).some((m) => m.memberId === memberId && m.active)) throw new Error('The member is still active in the family: nothing was erased.');
  },
  withoutMember: (item, memberId) => {
    const isTheirs = isOfTheirTurn(item.SK, memberId);
    if (!item.SK.startsWith('REMINDER#')) return isTheirs ? undefined : item;
    const { recipientMemberIds, fireAt, cancelled } = item as unknown as Pick<Reminder, 'recipientMemberIds' | 'fireAt' | 'cancelled'>;
    if (!isTheirs && !recipientMemberIds.includes(memberId)) return item;
    const isToCome = !cancelled && Date.parse(fireAt) > now().getTime();
    return isToCome && recipientMemberIds.some((id) => id !== memberId) ? item : undefined;
  },
});
