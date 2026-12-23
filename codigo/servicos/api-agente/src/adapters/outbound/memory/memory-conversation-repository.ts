import { ValidationError } from '@mfp/service-kit/errors';
import type { Conversation } from '../../../domain/conversation.ts';
import type { ConversationPage, ConversationRepository } from '../../../ports/conversation-repository.ts';

/** Local runs and tests only (ADR-0067). The cursor is the position in the list. */
export class MemoryConversationRepository implements ConversationRepository {
  readonly #byUser = new Map<string, Map<string, Conversation>>();

  put(userId: string, conversation: Conversation): void {
    const own = this.#byUser.get(userId) ?? new Map<string, Conversation>();
    own.set(conversation.conversationId, conversation);
    this.#byUser.set(userId, own);
  }

  list(userId: string, options: { updatedAfter: string; limit: number; cursor?: string }): Promise<ConversationPage> {
    const start = options.cursor === undefined ? 0 : Number(options.cursor);
    if (!Number.isInteger(start) || start < 0) return Promise.reject(new ValidationError('Invalid cursor.'));
    const all = [...(this.#byUser.get(userId)?.values() ?? [])]
      .filter((conversation) => conversation.updatedAt > options.updatedAfter)
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    const end = start + options.limit;
    return Promise.resolve({
      items: all.slice(start, end).map(({ messages: _messages, ...summary }) => summary),
      ...(end < all.length ? { nextCursor: String(end) } : {}),
    });
  }

  find(userId: string, conversationId: string): Promise<Conversation | undefined> {
    return Promise.resolve(this.#byUser.get(userId)?.get(conversationId));
  }

  delete(userId: string, conversationId: string): Promise<void> {
    this.#byUser.get(userId)?.delete(conversationId);
    return Promise.resolve();
  }

  deleteAll(userId: string): Promise<void> {
    this.#byUser.delete(userId);
    return Promise.resolve();
  }
}
