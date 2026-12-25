import type { ActionEntry, ActionOutcome } from '../domain/action-record.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock } from '../ports/conversation-repository.ts';
import type { MemberContext } from '../ports/member-context.ts';
import type { ToolOutcome } from '../ports/tools.ts';

export interface Actor {
  readonly caller: Pick<Caller, 'userId'>;
  readonly member: Omit<MemberContext, 'familyName'>;
  readonly conversationId: string;
}

/** Throws when it was not written: what has to be on record does not go out. */
export type WriteAction = (actionId: string, entry: ActionEntry) => Promise<void>;

export interface ActionRecorder {
  readonly newId: () => string;
  readonly now: () => Date;
  readonly write: WriteAction;
}

export const recorderFor =
  ({ actions, clock }: { readonly actions: ActionLog; readonly clock: Clock }) =>
  ({ caller, member, conversationId }: Actor): WriteAction =>
  (actionId, entry) =>
      actions.write({
        // Whoever is responsible for a dependent sees what they did for themselves too (RN-IA-LIMITES-015).
        ...(member.role === 'dependent' ? { targetMemberId: member.memberId, targetName: member.displayName } : {}),
        ...entry,
        actionId,
        channel: 'assistant',
        occurredAt: clock.now().toISOString(),
        userId: caller.userId,
        requestedBy: member.displayName,
        familyId: member.familyId,
        conversationId,
      });

export const recordedOutcome = (state: ToolOutcome['state']): ActionOutcome => {
  if (state === 'ok' || state === 'done') return 'done';
  return state === 'failed' ? 'failed' : 'declined';
};
