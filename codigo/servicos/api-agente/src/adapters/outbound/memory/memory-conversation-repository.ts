import { ValidationError } from '@mfp/service-kit/errors';
import type { Conversation, Message } from '../../../domain/conversation.ts';
import type { PendingAction } from '../../../domain/pending-action.ts';
import type { SharedConversation } from '../../../domain/rating.ts';
import type { ConversationPage, ConversationRepository, MessageRating, NewTurn, SentRequest, SessionActionReport, TurnHead, TurnStart } from '../../../ports/conversation-repository.ts';

/** Local runs and tests only (ADR-0067). The cursor is the position in the list. */
export class MemoryConversationRepository implements ConversationRepository {
  readonly #byUser = new Map<string, Map<string, Conversation>>();
  readonly #sent = new Map<string, SentRequest>();
  /** By conversation: the answer being written. */
  readonly #active = new Map<string, { messageId: string; until: string; stop: boolean }>();

  readonly #actions = new Map<string, PendingAction>();

  /** What people sent to the team. */
  readonly shared = new Map<string, SharedConversation>();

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
      items: all.slice(start, end).map(({ messages: _messages, pendingActionId: _pendingActionId, ...summary }) => summary),
      ...(end < all.length ? { nextCursor: String(end) } : {}),
    });
  }

  find(userId: string, conversationId: string, lastMessages = Infinity): Promise<Conversation | undefined> {
    const found = this.#byUser.get(userId)?.get(conversationId);
    return Promise.resolve(found && { ...found, messages: found.messages.slice(-lastMessages) });
  }

  delete(userId: string, conversationId: string): Promise<void> {
    this.#byUser.get(userId)?.delete(conversationId);
    for (const own of [this.#actions, this.shared]) for (const [key, item] of own) if (key.startsWith(`${userId} `) && item.conversationId === conversationId) own.delete(key);
    return Promise.resolve();
  }

  async deleteAll(userId: string): Promise<void> {
    for (const conversationId of [...(this.#byUser.get(userId)?.keys() ?? [])]) await this.delete(userId, conversationId);
  }

  async erase(userId: string): Promise<void> {
    await this.deleteAll(userId);
    for (const own of [this.#sent, this.#actions]) for (const key of own.keys()) if (key.startsWith(`${userId} `)) own.delete(key);
  }

  findSent(userId: string, clientMessageId: string): Promise<SentRequest | undefined> {
    return Promise.resolve(this.#sent.get(`${userId} ${clientMessageId}`));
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
    const { pendingActionId: _replaced, ...kept } = current ?? {};
    this.put(userId, { ...kept, conversationId, title: title ?? current?.title ?? '', updatedAt: now, messages: [...(current?.messages ?? []).filter((each) => !messages.some((message) => message.messageId === each.messageId)), ...messages] });
    return Promise.resolve({ state: 'started' });
  }

  finishTurn(userId: string, conversationId: string, answer: Message, { pendingAction, ...head }: TurnHead): Promise<void> {
    const current = this.#byUser.get(userId)?.get(conversationId);
    if (current && this.#active.get(conversationId)?.messageId === answer.messageId) {
      this.#active.delete(conversationId);
      if (pendingAction) this.#actions.set(`${userId} ${pendingAction.pendingActionId}`, pendingAction);
      this.#write(userId, { ...current, ...head, ...(pendingAction ? { pendingActionId: pendingAction.pendingActionId } : {}) }, answer);
    }
    return Promise.resolve();
  }

  findAction(userId: string, pendingActionId: string): Promise<PendingAction | undefined> {
    return Promise.resolve(this.#actions.get(`${userId} ${pendingActionId}`));
  }

  decideAction(userId: string, action: PendingAction, answer: Message): Promise<boolean> {
    const current = this.#byUser.get(userId)?.get(action.conversationId);
    if (current?.pendingActionId !== action.pendingActionId) return Promise.resolve(false);
    const { pendingActionId: _decided, ...head } = current;
    this.#actions.set(`${userId} ${action.pendingActionId}`, action);
    this.#writeCard(userId, head, answer);
    return Promise.resolve(true);
  }

  finishAction(userId: string, action: PendingAction, answer: Message, updatedAt?: string): Promise<void> {
    const key = `${userId} ${action.pendingActionId}`;
    if (this.#actions.get(key)?.state !== 'confirmed') return Promise.resolve();
    this.#actions.set(key, action);
    const current = this.#byUser.get(userId)?.get(action.conversationId);
    const waitsAgain = action.state === 'pending' && current?.updatedAt === updatedAt;
    if (current) this.#writeCard(userId, { ...current, ...(waitsAgain ? { pendingActionId: action.pendingActionId } : {}) }, answer);
    return Promise.resolve();
  }

  markUndone(userId: string, conversationId: string, actionId: string): Promise<void> {
    const found = this.#byUser.get(userId)?.get(conversationId);
    const parts = (each: Message) => each.parts.map((part) => (part.type === 'result_card' && part.actionId === actionId ? { ...part, undo: { state: 'done' } } : part));
    if (found) this.put(userId, { ...found, messages: found.messages.map((each) => ({ ...each, parts: parts(each) })) });
    return Promise.resolve();
  }

  reportAction(userId: string, { conversationId, messageId, action, state }: SessionActionReport): Promise<void> {
    const found = this.#byUser.get(userId)?.get(conversationId);
    const parts = (each: Message) => each.parts.map((part) => (part.type === 'session_action' && part.action === action ? { ...part, state } : part));
    if (found) this.put(userId, { ...found, messages: found.messages.map((each) => (each.messageId === messageId ? { ...each, parts: parts(each) } : each)) });
    return Promise.resolve();
  }

  rate(userId: string, { conversationId, messageId, rating, shared }: MessageRating): Promise<void> {
    const found = this.#byUser.get(userId)?.get(conversationId);
    if (!found) return Promise.resolve();
    const rated = ({ rating: _before, ...message }: Message): Message => ({ ...message, ...(rating ? { rating } : {}) });
    this.put(userId, { ...found, messages: found.messages.map((each) => (each.messageId === messageId ? rated(each) : each)) });
    if (shared) this.shared.set(`${userId} ${messageId}`, shared);
    else this.shared.delete(`${userId} ${messageId}`);
    return Promise.resolve();
  }

  /** Only what an action changes in its message: the person may rate it meanwhile. */
  #writeCard(userId: string, conversation: Conversation, { messageId, parts, executingUntil }: Message): void {
    const kept = conversation.messages.find((each) => each.messageId === messageId);
    if (!kept) return;
    const { executingUntil: _before, ...message } = kept;
    this.#write(userId, conversation, { ...message, parts, ...(executingUntil ? { executingUntil } : {}) });
  }

  #write(userId: string, conversation: Conversation, answer: Message): void {
    this.put(userId, { ...conversation, messages: conversation.messages.map((each) => (each.messageId === answer.messageId ? answer : each)) });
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
