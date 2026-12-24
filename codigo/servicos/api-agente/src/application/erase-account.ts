import type { CloudEvent } from '@mfp/contracts';
import type { ConversationRepository } from '../ports/conversation-repository.ts';

export const USER_ACCOUNT_DELETED = 'mfp.family.UserAccountDeleted.v1';

/** Deleting the account erases the history of the assistant too (RN-IDF-AUTH-010, RN-IA-CONVERSA-010). */
export const createAccountErasure =
  (conversations: Pick<ConversationRepository, 'erase'>) =>
  async (event: CloudEvent): Promise<'applied' | 'ignored'> => {
    if (event.type !== USER_ACCOUNT_DELETED) return 'ignored';
    const { userId } = (event.data ?? {}) as { userId?: unknown };
    if (typeof userId !== 'string' || userId.length === 0) throw new Error('UserAccountDeleted without userId.');
    await conversations.erase(userId);
    return 'applied';
  };

export type AccountErasure = ReturnType<typeof createAccountErasure>;
