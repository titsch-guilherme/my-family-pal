import { ConflictError, DomainError, ForbiddenError, NotFoundError } from '@mfp/service-kit/errors';
import { isExpired } from '../domain/pending-action.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { MemberContextReader } from '../ports/member-context.ts';
import type { CommandSender } from '../ports/tools.ts';

export interface UndoActionDeps {
  readonly members: MemberContextReader;
  readonly conversations: ConversationRepository;
  readonly commands: CommandSender;
  readonly clock: Clock;
  readonly actions: ActionLog;
}

/** CMD-UndoAssistantAction (RN-IA-CONVERSA-006): a touch on "Desfazer". The service decides, with the permission of now. */
export const undoActionHandler =
  ({ members, conversations, commands, clock, actions }: UndoActionDeps) =>
  async (caller: Caller, { actionId }: { readonly actionId: string }): Promise<{ readonly ok: true }> => {
    const { userId } = caller;
    const record = await actions.find(userId, actionId);
    if (!record?.undo || !record.conversationId) throw new NotFoundError('There is nothing to undo.', 'action-not-found');
    const { conversationId, undo } = record;
    // A second touch only finishes what the first may have left: the card.
    if (!record.undoneAt) {
      const now = clock.now();
      if (isExpired(undo.until, now)) throw new ConflictError('It is too late to undo this action.', 'undo-expired');
      const member = await members.read(caller);
      if (member?.familyId !== record.familyId) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
      const { state } = await commands.send(undo.command, { caller, member, conversationId, idempotencyKey: `agent-undo-${actionId}` });
      if (state === 'denied') throw new ForbiddenError();
      if (state === 'rejected') throw new ConflictError('The service refused to undo this action.', 'undo-refused');
      // Not found: already deleted on the screen, which is what the person wants.
      if (state !== 'ok' && state !== 'not_found') throw new DomainError('service-unavailable', 'A service the assistant depends on did not answer.', 503);
      await actions.write({ ...record, undoneAt: now.toISOString() });
    }
    await conversations.markUndone(userId, conversationId, actionId);
    return { ok: true };
  };
