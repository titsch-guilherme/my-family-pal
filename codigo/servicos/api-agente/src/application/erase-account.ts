import type { CloudEvent } from '@mfp/contracts';
import type { UsageRepository } from '../ports/usage-repository.ts';
import type { TeamControlsEraser } from '../ports/team-controls.ts';
import type { ConversationRepository } from '../ports/conversation-repository.ts';

export const USER_ACCOUNT_DELETED = 'mfp.family.UserAccountDeleted.v1';
export const FAMILY_DELETED = 'mfp.family.FamilyDeleted.v1';

const idIn = (event: CloudEvent, field: 'userId' | 'familyId'): string => {
  const id = (event.data as Record<string, unknown> | undefined)?.[field];
  if (typeof id !== 'string' || id.length === 0) throw new Error(`${event.type} without ${field}.`);
  return id;
};

/**
 * Deleting the account erases the history of the assistant too (RN-IDF-AUTH-010, RN-IA-CONVERSA-010). A deleted family leaves
 * its costs to the totals of the team, and its alerts and the pauses of its people, without its name.
 */
export const createAccountErasure =
  (conversations: Pick<ConversationRepository, 'erase'>, usage: Pick<UsageRepository, 'forgetFamilyName' | 'forgetSignals'>, controls: TeamControlsEraser) =>
  async (event: CloudEvent): Promise<'applied' | 'ignored'> => {
    if (event.type === USER_ACCOUNT_DELETED) {
      const userId = idIn(event, 'userId');
      await Promise.all([conversations.erase(userId), usage.forgetSignals(userId), controls.forgetUser(userId)]);
    } else if (event.type === FAMILY_DELETED) {
      const familyId = idIn(event, 'familyId');
      await Promise.all([usage.forgetFamilyName(familyId), controls.forgetFamily(familyId)]);
    } else return 'ignored';
    return 'applied';
  };

export type AccountErasure = ReturnType<typeof createAccountErasure>;
