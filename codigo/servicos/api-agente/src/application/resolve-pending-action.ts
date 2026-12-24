import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import type { Conversation, Message, MessagePart } from '../domain/conversation.ts';
import { NOTICES, notSaved, type NoticePart } from '../domain/notices.ts';
import { executingUntil, isExpired, withCard, type PendingAction } from '../domain/pending-action.ts';
import { actionIdOf, entryOf, type ActionEntry } from '../domain/action-record.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { MemberContext, MemberContextReader } from '../ports/member-context.ts';
import type { CommandSender, ToolOutcome } from '../ports/tools.ts';
import { recordedOutcome, recorderFor } from './action-recorder.ts';

export interface ResolvePendingActionDeps {
  readonly members: MemberContextReader;
  readonly conversations: ConversationRepository;
  readonly commands: CommandSender;
  readonly clock: Clock;
  readonly actions: ActionLog;
}

export interface Resolution {
  readonly state: 'confirmed' | 'cancelled' | 'saved' | 'discarded' | 'expired' | 'failed';
}

/** Limit of the contract for a title and for the values of a notice: a long name does not fit in the line of its change. */
const MAX_ITEM = 120;

/** What the touch became, in the words of the contract for each kind of card. */
const decidedAs = ({ proposal }: PendingAction, confirmed: boolean): 'confirmed' | 'cancelled' | 'saved' | 'discarded' => {
  if (proposal) return confirmed ? 'saved' : 'discarded';
  return confirmed ? 'confirmed' : 'cancelled';
};

/** What was made and what was not, one by one. */
const unfinished = ({ pendingActionId, steps }: PendingAction, made: number, failure: ToolOutcome['state']): MessagePart[] => {
  const reason = failure === 'denied' ? [NOTICES.permission] : [];
  if (made === 0) return failure === 'denied' ? reason : [NOTICES.failed];
  return [
    ...steps.slice(0, made).map(({ command, line }, index) => ({ type: 'result_card' as const, actionId: actionIdOf(pendingActionId, index), domain: command.service, title: line.slice(0, MAX_ITEM) })),
    ...steps.slice(made).map(({ line }) => notSaved(line.slice(0, MAX_ITEM))),
    ...reason,
  ];
};

/** CMD-ResolvePendingAction: a touch on the card, the only way an action is confirmed (RF-IA-LIMITES-005). */
export const resolvePendingActionHandler = ({ members, conversations, commands, clock, actions }: ResolvePendingActionDeps) => {
  const recorder = recorderFor({ actions, clock });

  interface Shown extends Pick<Conversation, 'updatedAt'> {
    readonly message: Message;
  }

  const cardMessage = async (userId: string, { conversationId, messageId }: PendingAction): Promise<Shown | undefined> => {
    const found = await conversations.find(userId, conversationId);
    const message = found?.messages.find((each) => each.messageId === messageId);
    return found && message ? { message, updatedAt: found.updatedAt } : undefined;
  };

  /** Whoever left that family meanwhile confirms nothing in it. */
  const memberOf = async (caller: Caller, action: PendingAction): Promise<MemberContext> => {
    const member = await members.read(caller);
    if (member?.familyId !== action.familyId) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    return member;
  };

  /** A proposal that was not saved is there for another touch: nothing was changed (ADR-0054 §5). */
  const finishProposal = async (userId: string, action: PendingAction, { message, updatedAt }: Shown, failure: ToolOutcome['state'] | undefined): Promise<void> => {
    const { pendingActionId, proposal } = action;
    if (!failure) {
      await conversations.finishAction(userId, { ...action, state: 'done' }, withCard(message, pendingActionId, { state: 'saved', ...(proposal ? { link: proposal.link } : {}) }));
      return;
    }
    const notice = failure === 'denied' ? NOTICES.permission : NOTICES.mealNotLogged;
    const again = withCard(message, pendingActionId, { state: 'pending' });
    // Said once, however many times it fails.
    const parts = [...again.parts.filter(({ type, messageKey }) => type !== 'notice' || messageKey !== notice.messageKey), notice];
    await conversations.finishAction(userId, { ...action, state: 'pending' }, { ...again, parts }, updatedAt);
  };

  /** The service checks again who may do this, with the token of now (RN-IA-LIMITES-007, -012). */
  const execute = async (caller: Caller, action: PendingAction, { message: { executingUntil: _over, ...message }, updatedAt }: Shown, member: MemberContext): Promise<Resolution> => {
    const { conversationId, pendingActionId, steps } = action;
    const keyOf = (index: number): string => (steps.length === 1 ? `agent-${pendingActionId}` : `agent-${pendingActionId}-${index + 1}`);
    let made = 0;
    let failure: ToolOutcome['state'] | undefined;
    const record = recorder({ caller, member, conversationId });
    const entries: ActionEntry[] = [];
    const notices: NoticePart[] = [];
    for (const [index, step] of steps.entries()) {
      const { command } = step;
      const entry: ActionEntry = { ...entryOf(step), confirmation: action.proposal ? 'proposal' : 'confirmed', ...(action.confirmedAt ? { confirmedAt: action.confirmedAt } : {}) };
      // On record before it goes out. When that fails, it is like an execution that stopped halfway: a later touch goes on.
      await record(actionIdOf(pendingActionId, index), entry);
      const sent = await commands.send(command, { caller, member, conversationId, idempotencyKey: keyOf(index) });
      const { state } = sent;
      if (sent.state === 'ok') notices.push(...(sent.notices ?? []));
      entries.push({ ...entry, outcome: recordedOutcome(state) });
      // What was made stays, and nothing after the first failure goes out (RN-IA-LIMITES-013).
      if (state !== 'ok') {
        failure = state;
        break;
      }
      made += 1;
    }
    // Before the action is closed: when this fails, a later touch goes on, and completes the record with the same keys.
    await Promise.all(entries.map((entry, index) => record(actionIdOf(pendingActionId, index), entry)));
    if (action.proposal) {
      await finishProposal(caller.userId, action, { message, updatedAt }, failure);
      return { state: failure ? 'failed' : 'saved' };
    }
    const outcome = [...(failure ? unfinished(action, made, failure) : []), ...notices];
    await conversations.finishAction(caller.userId, { ...action, state: failure ? 'failed' : 'done' }, { ...message, parts: [...message.parts, ...outcome] });
    return { state: failure ? 'failed' : 'confirmed' };
  };

  /** The touch came after another one: the answer is what already happened. */
  const alreadyDecided = async (caller: Caller, action: PendingAction, decision: 'confirm' | 'reject'): Promise<Resolution> => {
    switch (action.state) {
      // Replaced by another request.
      case 'pending':
      case 'cancelled':
        return { state: decidedAs(action, false) };
      case 'done':
        return { state: decidedAs(action, true) };
      case 'failed':
        return { state: 'failed' };
      case 'confirmed': {
        const shown = await cardMessage(caller.userId, action);
        const abandoned = isExpired(executingUntil(action), clock.now());
        // Only a touch to confirm sends it out again.
        if (!shown || !abandoned || decision === 'reject') throw new ConflictError('This action is being executed.', 'request-in-progress');
        return execute(caller, action, shown, await memberOf(caller, action));
      }
    }
  };

  return async (caller: Caller, { pendingActionId, decision }: { readonly pendingActionId: string; readonly decision: 'confirm' | 'reject' }): Promise<Resolution> => {
    const { userId } = caller;
    const action = await conversations.findAction(userId, pendingActionId);
    // Same answer for one that never existed, is of someone else, had its conversation deleted, or is too old to be stored.
    if (!action) return { state: 'expired' };
    if (action.state !== 'pending') return alreadyDecided(caller, action, decision);
    const now = clock.now();
    if (isExpired(action.expiresAt, now)) return { state: 'expired' };

    const confirmed = decision === 'confirm';
    if (confirmed && action.proposal?.saveEnabled === false) throw new ConflictError('Something in this proposal has to be solved first.', 'proposal-incomplete');
    const member = confirmed ? await memberOf(caller, action) : undefined;
    const before = await cardMessage(userId, action);
    if (!before) return { state: decidedAs(action, false) };
    const decided: PendingAction = confirmed ? { ...action, state: 'confirmed', confirmedAt: now.toISOString() } : { ...action, state: 'cancelled' };
    const message = withCard(before.message, pendingActionId, { state: decidedAs(action, confirmed) });
    if (!(await conversations.decideAction(userId, decided, confirmed ? { ...message, executingUntil: executingUntil(decided) } : message))) return alreadyDecided(caller, (await conversations.findAction(userId, pendingActionId)) ?? action, decision);
    if (member) return execute(caller, decided, { message, updatedAt: before.updatedAt }, member);
    const { conversationId, familyId, actor } = action;
    const record = recorder({ caller, member: { familyId, ...actor }, conversationId });
    await Promise.all(action.steps.map((step, index) => record(actionIdOf(pendingActionId, index), { ...entryOf(step), ...(action.proposal ? { confirmation: 'proposal' as const } : {}), outcome: 'cancelled' })));
    return { state: decidedAs(action, false) };
  };
};
