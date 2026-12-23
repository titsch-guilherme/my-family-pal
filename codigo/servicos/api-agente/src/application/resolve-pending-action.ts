import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import type { Message } from '../domain/conversation.ts';
import { NOTICES } from '../domain/notices.ts';
import { isExpired, withCard, type PendingAction } from '../domain/pending-action.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { MemberContextReader } from '../ports/member-context.ts';
import type { CommandSender } from '../ports/tools.ts';

/** Longer than a command can take: whoever was executing it is gone, and the same key makes it safe to send again. */
const ABANDONED_AFTER_MS = 60_000;

export interface ResolvePendingActionDeps {
  readonly members: MemberContextReader;
  readonly conversations: ConversationRepository;
  readonly commands: CommandSender;
  readonly clock: Clock;
}

export interface Resolution {
  readonly state: 'confirmed' | 'cancelled' | 'expired' | 'failed';
}

/** CMD-ResolvePendingAction: a touch on the card, the only way an action is confirmed (RF-IA-LIMITES-005). */
export const resolvePendingActionHandler = ({ members, conversations, commands, clock }: ResolvePendingActionDeps) => {
  const cardMessage = async (userId: string, { conversationId, messageId }: PendingAction): Promise<Message | undefined> =>
    (await conversations.find(userId, conversationId))?.messages.find((each) => each.messageId === messageId);

  /** The service checks again who may do this, with the token of now (RN-IA-LIMITES-007, -012). */
  const execute = async (caller: Caller, action: PendingAction, message: Message): Promise<Resolution> => {
    const { conversationId, pendingActionId, command } = action;
    const { state } = await commands.send(command, { caller, conversationId, idempotencyKey: `agent-${pendingActionId}` });
    const done = state === 'ok';
    const notice = state === 'denied' ? NOTICES.permission : NOTICES.failed;
    await conversations.finishAction(caller.userId, { ...action, state: done ? 'done' : 'failed' }, done ? message : { ...message, parts: [...message.parts, notice] });
    return { state: done ? 'confirmed' : 'failed' };
  };

  /** The touch came after another one: the answer is what already happened. */
  const alreadyDecided = async (caller: Caller, action: PendingAction): Promise<Resolution> => {
    switch (action.state) {
      // Replaced by another request, or its conversation was deleted.
      case 'pending':
      case 'cancelled':
        return { state: 'cancelled' };
      case 'done':
        return { state: 'confirmed' };
      case 'failed':
        return { state: 'failed' };
      case 'confirmed': {
        const message = await cardMessage(caller.userId, action);
        const abandoned = clock.now().getTime() - Date.parse(action.confirmedAt ?? '') > ABANDONED_AFTER_MS;
        if (!message || !abandoned) throw new ConflictError('This action is being executed.', 'request-in-progress');
        return execute(caller, action, message);
      }
    }
  };

  return async (caller: Caller, { pendingActionId, decision }: { readonly pendingActionId: string; readonly decision: 'confirm' | 'reject' }): Promise<Resolution> => {
    const { userId } = caller;
    const action = await conversations.findAction(userId, pendingActionId);
    // Same answer for one that never existed, is of someone else, or is too old to be stored.
    if (!action) return { state: 'expired' };
    if (action.state !== 'pending') return alreadyDecided(caller, action);
    const now = clock.now();
    if (isExpired(action.expiresAt, now)) return { state: 'expired' };

    const confirmed = decision === 'confirm';
    if (confirmed && (await members.read(caller))?.familyId !== action.familyId) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    const before = await cardMessage(userId, action);
    if (!before) return { state: 'cancelled' };
    const decided: PendingAction = confirmed ? { ...action, state: 'confirmed', confirmedAt: now.toISOString() } : { ...action, state: 'cancelled' };
    const message = withCard(before, pendingActionId, confirmed ? 'confirmed' : 'cancelled');
    if (!(await conversations.decideAction(userId, decided, message))) return alreadyDecided(caller, (await conversations.findAction(userId, pendingActionId)) ?? action);
    return confirmed ? execute(caller, decided, message) : { state: 'cancelled' };
  };
};
