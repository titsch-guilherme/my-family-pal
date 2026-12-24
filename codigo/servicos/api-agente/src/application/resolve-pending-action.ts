import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import { MAX_PARTS, type Message, type MessagePart } from '../domain/conversation.ts';
import { NOTICES, notSaved } from '../domain/notices.ts';
import { executingUntil, isExpired, withCard, type ActionStep, type PendingAction } from '../domain/pending-action.ts';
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
  readonly state: 'confirmed' | 'cancelled' | 'expired' | 'failed';
}

/** Limit of the contract for a title and for the values of a notice: a long name does not fit in the line of its change. */
const MAX_ITEM = 120;

/** By change, what goes on from it by a button, such as an invite to share. */
type Shown = ReadonlyArray<readonly MessagePart[]>;

const madeCard = ({ pendingActionId }: PendingAction, { command, line }: ActionStep, index: number, shown: Shown): MessagePart[] => [
  { type: 'result_card', actionId: actionIdOf(pendingActionId, index), domain: command.service, title: line.slice(0, MAX_ITEM) },
  ...(shown[index] ?? []),
];

/** The card of the confirmation already says it all, except whose each button is. */
const toGoOn = (action: PendingAction, shown: Shown): MessagePart[] => action.steps.flatMap((step, index) => (shown[index]?.length ? madeCard(action, step, index, shown) : []));

/** What was made and what was not, one by one. */
const unfinished = (action: PendingAction, shown: Shown, failure: ToolOutcome['state']): MessagePart[] => {
  const { steps } = action;
  const made = shown.length;
  const reason = failure === 'denied' ? [NOTICES.permission] : [];
  if (made === 0) return failure === 'denied' ? reason : [NOTICES.failed];
  return [
    ...steps.slice(0, made).flatMap((step, index) => madeCard(action, step, index, shown)),
    ...steps.slice(made).map(({ line }) => notSaved(line.slice(0, MAX_ITEM))),
    ...reason,
  ];
};

/** What was done always shows. In the longest lists the last buttons do not fit: those go on from the screen of the member. */
const thatFit = (before: number, parts: readonly MessagePart[]): MessagePart[] => {
  let over = before + parts.length - MAX_PARTS;
  return parts.toReversed().filter(({ type }) => type !== 'device_action' || over-- <= 0).toReversed();
};

/** CMD-ResolvePendingAction: a touch on the card, the only way an action is confirmed (RF-IA-LIMITES-005). */
export const resolvePendingActionHandler = ({ members, conversations, commands, clock, actions }: ResolvePendingActionDeps) => {
  const recorder = recorderFor({ actions, clock });

  const cardMessage = async (userId: string, { conversationId, messageId }: PendingAction): Promise<Message | undefined> =>
    (await conversations.find(userId, conversationId))?.messages.find((each) => each.messageId === messageId);

  /** Whoever left that family meanwhile confirms nothing in it. */
  const memberOf = async (caller: Caller, action: PendingAction): Promise<MemberContext> => {
    const member = await members.read(caller);
    if (member?.familyId !== action.familyId) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    return member;
  };

  /** The service checks again who may do this, with the token of now (RN-IA-LIMITES-007, -012). */
  const execute = async (caller: Caller, action: PendingAction, { executingUntil: _over, ...message }: Message, member: MemberContext): Promise<Resolution> => {
    const { conversationId, pendingActionId, steps } = action;
    const keyOf = (index: number): string => (steps.length === 1 ? `agent-${pendingActionId}` : `agent-${pendingActionId}-${index + 1}`);
    let failure: ToolOutcome['state'] | undefined;
    const record = recorder({ caller, member, conversationId });
    const entries: ActionEntry[] = [];
    /** One entry for each change that was made. */
    const shown: Array<readonly MessagePart[]> = [];
    for (const [index, step] of steps.entries()) {
      const { command } = step;
      const entry: ActionEntry = { ...entryOf(step), confirmation: 'confirmed', ...(action.confirmedAt ? { confirmedAt: action.confirmedAt } : {}) };
      // On record before it goes out. When that fails, it is like an execution that stopped halfway: a later touch goes on.
      await record(actionIdOf(pendingActionId, index), entry);
      const outcome = await commands.send(command, { caller, member, conversationId, idempotencyKey: keyOf(index) });
      const { state } = outcome;
      entries.push({ ...entry, outcome: recordedOutcome(state) });
      // What was made stays, and nothing after the first failure goes out (RN-IA-LIMITES-013).
      if (outcome.state !== 'ok') {
        failure = state;
        break;
      }
      shown.push(outcome.shown ?? []);
    }
    // Before the action is closed: when this fails, a later touch goes on, and completes the record with the same keys.
    await Promise.all(entries.map((entry, index) => record(actionIdOf(pendingActionId, index), entry)));
    const outcome = failure ? unfinished(action, shown, failure) : toGoOn(action, shown);
    await conversations.finishAction(caller.userId, { ...action, state: failure ? 'failed' : 'done' }, { ...message, parts: [...message.parts, ...thatFit(message.parts.length, outcome)] });
    return { state: failure ? 'failed' : 'confirmed' };
  };

  /** The touch came after another one: the answer is what already happened. */
  const alreadyDecided = async (caller: Caller, action: PendingAction, decision: 'confirm' | 'reject'): Promise<Resolution> => {
    switch (action.state) {
      // Replaced by another request.
      case 'pending':
      case 'cancelled':
        return { state: 'cancelled' };
      case 'done':
        return { state: 'confirmed' };
      case 'failed':
        return { state: 'failed' };
      case 'confirmed': {
        const message = await cardMessage(caller.userId, action);
        const abandoned = isExpired(executingUntil(action), clock.now());
        // Only a touch to confirm sends it out again.
        if (!message || !abandoned || decision === 'reject') throw new ConflictError('This action is being executed.', 'request-in-progress');
        return execute(caller, action, message, await memberOf(caller, action));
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
    const member = confirmed ? await memberOf(caller, action) : undefined;
    const before = await cardMessage(userId, action);
    if (!before) return { state: 'cancelled' };
    const decided: PendingAction = confirmed ? { ...action, state: 'confirmed', confirmedAt: now.toISOString() } : { ...action, state: 'cancelled' };
    const message = withCard(before, pendingActionId, confirmed ? 'confirmed' : 'cancelled');
    if (!(await conversations.decideAction(userId, decided, confirmed ? { ...message, executingUntil: executingUntil(decided) } : message))) return alreadyDecided(caller, (await conversations.findAction(userId, pendingActionId)) ?? action, decision);
    if (member) return execute(caller, decided, message, member);
    const { conversationId, familyId, actor } = action;
    const record = recorder({ caller, member: { familyId, ...actor }, conversationId });
    await Promise.all(action.steps.map((step, index) => record(actionIdOf(pendingActionId, index), { ...entryOf(step), outcome: 'cancelled' })));
    return { state: 'cancelled' };
  };
};
