import type { CollectPersonData } from '@mfp/service-kit/data-export';
import type { ActionLog } from '../ports/action-log.ts';
import type { ConversationRepository } from '../ports/conversation-repository.ts';

/** Before anything the assistant ever stored: the copy is of all there is, not only of what the history shows. */
const SINCE = '2000-01-01T00:00:00.000Z';
const PAGE = 50;

/** What the assistant keeps about a person, for the copy they asked for (RF-BKO-ACAO-007). */
export const createPersonalData =
  (conversations: Pick<ConversationRepository, 'list' | 'find'>, actions: Pick<ActionLog, 'list'>): CollectPersonData =>
  async ({ userId }) => {
    const found = [];
    let cursor: string | undefined;
    do {
      const page = await conversations.list(userId, { updatedAfter: SINCE, limit: PAGE, ...(cursor ? { cursor } : {}) });
      for (const { conversationId } of page.items) {
        const conversation = await conversations.find(userId, conversationId);
        if (conversation) found.push(conversation);
      }
      cursor = page.nextCursor;
    } while (cursor);
    return { conversations: found, actions: await actions.list({ userId }, { after: SINCE, limit: Number.MAX_SAFE_INTEGER }) };
  };
