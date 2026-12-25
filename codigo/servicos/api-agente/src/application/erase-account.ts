import type { CloudEvent } from '@mfp/contracts';
import type { UsageRepository } from '../ports/usage-repository.ts';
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
 * its costs to the totals of the team, without its name.
 */
export const createAccountErasure =
  (conversations: Pick<ConversationRepository, 'erase'>, usage: Pick<UsageRepository, 'forgetFamilyName'>) =>
  async (event: CloudEvent): Promise<'applied' | 'ignored'> => {
    if (event.type === USER_ACCOUNT_DELETED) await conversations.erase(idIn(event, 'userId'));
    else if (event.type === FAMILY_DELETED) await usage.forgetFamilyName(idIn(event, 'familyId'));
    else return 'ignored';
    return 'applied';
  };

export type AccountErasure = ReturnType<typeof createAccountErasure>;
