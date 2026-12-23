import { ValidationError } from '@mfp/service-kit/errors';
import type { Conversation, Message } from '../../../domain/conversation.ts';
import type { ConversationPage, ConversationRepository, NewTurn, TurnStart } from '../../../ports/conversation-repository.ts';

/** Local runs and tests only (ADR-0067). The cursor is the position in the list. */
export class MemoryConversationRepository implements ConversationRepository {
  readonly #byUser = new Map<string, Map<string, Conversation>>();
  readonly #sent = new Map<string, { conversationId: string; messageId: string }>();
  /** By conversation: the answer being written. */
  readonly #active = new Map<string, { messageId: string; until: string; stop: boolean }>();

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

  find(userId: string, conversationId: string, lastMessages = Infinity): Promise<Conversation | undefined> {
    const found = this.#byUser.get(userId)?.get(conversationId);
    return Promise.resolve(found && { ...found, messages: found.messages.slice(-lastMessages) });
  }

  delete(userId: string, conversationId: string): Promise<void> {
    this.#byUser.get(userId)?.delete(conversationId);
    return Promise.resolve();
  }

  deleteAll(userId: string): Promise<void> {
    this.#byUser.delete(userId);
    return Promise.resolve();
  }

  startTurn(userId: string, turn: NewTurn): Promise<TurnStart> {
    const { conversationId, title, messages, now } = turn;
    const sentKey = `${userId} ${turn.clientMessageId}`;
    const sent = this.#sent.get(sentKey);
    if (sent) return Promise.resolve({ state: 'duplicate', ...sent });
    const current = this.#byUser.get(userId)?.get(conversationId);
    if (title === undefined && (!current || current.updatedAt <= turn.retainedAfter)) return Promise.resolve({ state: 'missing' });
    const active = this.#active.get(conversationId);
    if (active && active.until > now) return Promise.resolve({ state: 'busy' });
    const { messageId } = messages[1];
    this.#sent.set(sentKey, { conversationId, messageId });
    this.#active.set(conversationId, { messageId, until: turn.busyUntil, stop: false });
    this.put(userId, { ...current, conversationId, title: title ?? current?.title ?? '', updatedAt: now, messages: [...(current?.messages ?? []), ...messages] });
    return Promise.resolve({ state: 'started' });
  }

  finishTurn(userId: string, conversationId: string, answer: Message, head: { updatedAt: string; preview?: string }): Promise<void> {
    const current = this.#byUser.get(userId)?.get(conversationId);
    if (current && this.#active.get(conversationId)?.messageId === answer.messageId) {
      this.#active.delete(conversationId);
      this.put(userId, { ...current, ...head, messages: current.messages.map((each) => (each.messageId === answer.messageId ? answer : each)) });
    }
    return Promise.resolve();
  }

  requestStop(userId: string, conversationId: string, messageId: string): Promise<void> {
    const active = this.#active.get(conversationId);
    if (this.#byUser.get(userId)?.has(conversationId) && active?.messageId === messageId) active.stop = true;
    return Promise.resolve();
  }

  stopRequested(userId: string, conversationId: string, messageId: string): Promise<boolean> {
    const active = this.#active.get(conversationId);
    return Promise.resolve(!this.#byUser.get(userId)?.has(conversationId) || (active?.messageId === messageId && active.stop));
  }
}
