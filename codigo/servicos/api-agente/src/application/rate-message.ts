import { ConflictError, NotFoundError } from '@mfp/service-kit/errors';
import { isRetained, MAX_MESSAGES } from '../domain/conversation.ts';
import { canBeRated, sharedFrom, type Rating, type RatingReason } from '../domain/rating.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { MemberContextReader } from '../ports/member-context.ts';
import type { RatingLog } from '../ports/rating-log.ts';

export interface RateMessage {
  readonly conversationId: string;
  readonly messageId: string;
  /** Absent: the person takes the rating back. */
  readonly rating?: Rating;
  readonly reason?: RatingReason;
  readonly shareConversation?: boolean;
}

/** CMD-RateAssistantMessage (RF-IA-CONVERSA-017). Like the history, it needs a session but not a family, and refuses who the team blocked. */
export const rateMessageHandler =
  ({ members, conversations, clock }: { readonly members: MemberContextReader; readonly conversations: ConversationRepository; readonly clock: Clock }) =>
  async (caller: Caller, { conversationId, messageId, rating, reason, shareConversation = false }: RateMessage, log: RatingLog): Promise<{ readonly ok: true }> => {
    await members.read(caller);
    const { userId } = caller;
    const now = clock.now();
    const found = await conversations.find(userId, conversationId, MAX_MESSAGES);
    const message = found?.messages.find((each) => each.messageId === messageId);
    if (!found || !message || !isRetained(found.updatedAt, now)) throw new NotFoundError('Message not found.', 'message-not-found');
    if (!canBeRated(message)) throw new ConflictError('Only a finished answer can be rated.', 'message-not-rateable');
    // Always written: without the box, a copy sent before is taken back.
    await conversations.rate(userId, { conversationId, messageId, ...(rating ? { rating } : {}), ...(shareConversation ? { shared: sharedFrom(conversationId, found.messages, messageId, reason, now) } : {}) });
    log('answer.rated', { message_id: messageId, rating: rating ?? 'withdrawn', shared: shareConversation, ...(reason ? { reason } : {}) });
    return { ok: true };
  };
