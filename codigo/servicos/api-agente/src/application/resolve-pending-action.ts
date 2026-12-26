import { ConflictError, ForbiddenError } from '@mfp/service-kit/errors';
import { MAX_PARTS, type Conversation, type Message, type MessagePart } from '../domain/conversation.ts';
import { NOTICES, notSaved, type NoticePart } from '../domain/notices.ts';
import { currentCards, executingUntil, filled, isExpired, withCard, type ActionStep, type PendingAction, type PendingCommand, type ProposalContent, type ProposalLink, type SavedLink } from '../domain/pending-action.ts';
import { actionIdOf, entryOf, type ActionEntry } from '../domain/action-record.ts';
import { pauseInForce } from '../domain/team-controls.ts';
import type { ActionLog } from '../ports/action-log.ts';
import type { Alert } from '../ports/alert.ts';
import type { Caller } from '../ports/caller.ts';
import type { Clock, ConversationRepository } from '../ports/conversation-repository.ts';
import type { MemberContext, MemberContextReader } from '../ports/member-context.ts';
import type { TeamControlsReader } from '../ports/team-controls.ts';
import type { CommandSender, ToolOutcome } from '../ports/tools.ts';
import { recordedOutcome, recorderFor } from './action-recorder.ts';

export interface ResolvePendingActionDeps {
  readonly members: MemberContextReader;
  readonly conversations: ConversationRepository;
  readonly commands: CommandSender;
  readonly clock: Clock;
  readonly actions: ActionLog;
  /** Pauses of the team (RF-BKO-USOIA-007). */
  readonly controls: TeamControlsReader;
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

const NOT_SAVED: Readonly<Record<ProposalContent['kind'], NoticePart>> = { workout_plan: NOTICES.planNotSaved, meal_log: NOTICES.mealNotLogged, recipe: NOTICES.recipeNotSaved };

const linkOf = (link: ProposalLink, created: readonly string[]): SavedLink => ('createdBy' in link ? { destination: link.destination, entityId: String(created[link.createdBy]) } : link);

/** By change, what goes on from it by a button, such as an invite to share. */
type Buttons = ReadonlyArray<readonly MessagePart[]>;

const madeCard = ({ pendingActionId }: PendingAction, { command, line }: ActionStep, index: number, buttons: Buttons): MessagePart[] => [
  { type: 'result_card', actionId: actionIdOf(pendingActionId, index), domain: command.service, title: line.slice(0, MAX_ITEM) },
  ...(buttons[index] ?? []),
];

/** The card of the confirmation already says it all, except whose each button is. */
const toGoOn = (action: PendingAction, buttons: Buttons): MessagePart[] => action.steps.flatMap((step, index) => (buttons[index]?.length ? madeCard(action, step, index, buttons) : []));

/** What stayed made and what did not, one by one. */
const unfinished = (action: PendingAction, made: ReadonlySet<number>, failure: ToolOutcome['state'], buttons: Buttons): MessagePart[] => {
  const { steps } = action;
  const reason = failure === 'denied' ? [NOTICES.permission] : [];
  if (made.size === 0) return failure === 'denied' ? reason : [NOTICES.failed];
  return [
    ...steps.flatMap((step, index) => (made.has(index) ? madeCard(action, step, index, buttons) : [])),
    ...steps.flatMap(({ line }, index) => (made.has(index) ? [] : [notSaved(line.slice(0, MAX_ITEM))])),
    ...reason,
  ];
};

/** What was done always shows. In the longest lists the last buttons do not fit: those go on from the screen of the member. */
const withParts = (message: Message, parts: readonly MessagePart[]): Message => {
  let over = message.parts.length + parts.length - MAX_PARTS;
  const thatFit = parts.toReversed().filter(({ type }) => type !== 'device_action' || over-- <= 0).toReversed();
  return { ...message, parts: [...message.parts, ...thatFit] };
};

/** The message without what the last failure said, for this touch to say how it ended. */
const retried = (message: Message, { pendingActionId, steps }: PendingAction): Message => {
  const made = new Set(steps.map((_, index) => actionIdOf(pendingActionId, index)));
  return { ...message, parts: message.parts.filter(({ type, actionId }) => type !== 'notice' && !(type === 'result_card' && made.has(String(actionId)))) };
};

/** CMD-ResolvePendingAction: a touch on the card, the only way an action is confirmed (RF-IA-LIMITES-005). */
export const resolvePendingActionHandler = ({ members, conversations, commands, clock, actions, controls }: ResolvePendingActionDeps) => {
  const recorder = recorderFor({ actions, clock });

  interface Shown extends Pick<Conversation, 'updatedAt'> {
    readonly message: Message;
  }

  const cardMessage = async (userId: string, { conversationId, messageId }: PendingAction): Promise<Shown | undefined> => {
    const found = await conversations.find(userId, conversationId);
    const message = found?.messages.find((each) => each.messageId === messageId);
    return found && message ? { message, updatedAt: found.updatedAt } : undefined;
  };

  /** Whoever left that family meanwhile confirms nothing in it, nor does who the team paused: the card waits (RF-IA-CONVERSA-018 C04). */
  const memberOf = async (caller: Caller, action: PendingAction): Promise<MemberContext> => {
    const member = await members.read(caller);
    if (member?.familyId !== action.familyId) throw new ForbiddenError('The assistant needs a family.', 'not-a-family-member');
    const { pauses } = await controls.controlsOf(member.familyId, caller.userId);
    if (pauseInForce(pauses, clock.now())) throw new ForbiddenError('The assistant is paused.', 'assistant-paused');
    return member;
  };

  /** A proposal that was not saved is there for another touch, which goes on from `made` when something could not be taken back. */
  const waitAgain = async (userId: string, action: PendingAction, { message, updatedAt }: Shown, { failure, made, buttons, undone }: { readonly failure: ToolOutcome['state']; readonly made: ReadonlySet<number>; readonly buttons: Buttons; readonly undone: boolean }): Promise<void> => {
    const { pendingActionId, proposal, undoneTimes = 0 } = action;
    const notice = failure === 'denied' || !proposal ? NOTICES.permission : NOT_SAVED[proposal.kind];
    const again = withCard(message, pendingActionId, { state: 'pending' });
    const said = withParts(again, made.size > 0 ? unfinished(action, made, failure, buttons) : [notice]);
    await conversations.finishAction(userId, { ...action, state: 'pending', ...(undone ? { undoneTimes: undoneTimes + 1 } : {}) }, said, updatedAt);
  };

  /** The service checks again who may do this, with the token of now (RN-IA-LIMITES-007, -012). */
  const execute = async (caller: Caller, action: PendingAction, { message: { executingUntil: _over, ...shown }, updatedAt }: Shown, member: MemberContext, alert: Alert): Promise<Resolution> => {
    const { userId } = caller;
    const message = action.proposal ? retried(shown, action) : shown;
    const { conversationId, pendingActionId, steps, proposal, undoneTimes } = action;
    const key = `agent-${pendingActionId}${undoneTimes ? `-r${undoneTimes}` : ''}`;
    const keyOf = (index: number): string => (steps.length === 1 ? key : `${key}-${index + 1}`);
    const send = (command: PendingCommand, idempotencyKey: string) => commands.send(filled(command, created), { caller, member, conversationId, idempotencyKey });
    const created: string[] = [];
    let failure: ToolOutcome['state'] | undefined;
    const record = recorder({ caller, member, conversationId });
    const entries: ActionEntry[] = [];
    const notices: NoticePart[] = [];
    const cards: MessagePart[] = [];
    /** One entry for each change that was made. */
    const buttons: Array<readonly MessagePart[]> = [];
    for (const [index, step] of steps.entries()) {
      const entry: ActionEntry = { ...entryOf(step), confirmation: proposal ? 'proposal' : 'confirmed', ...(action.confirmedAt ? { confirmedAt: action.confirmedAt } : {}) };
      // On record before it goes out. When that fails, it is like an execution that stopped halfway: a later touch goes on.
      await record(actionIdOf(pendingActionId, index), entry);
      const outcome = await send(step.command, keyOf(index));
      entries.push({ ...entry, outcome: recordedOutcome(outcome.state) });
      // Nothing after the first failure goes out (RN-IA-LIMITES-013).
      if (outcome.state !== 'ok') {
        failure = outcome.state;
        break;
      }
      if (outcome.card) cards.push(outcome.card);
      buttons.push(outcome.shown ?? []);
      notices.push(...(outcome.notices ?? []));
      created.push(String((outcome.result as { readonly aggregateId?: unknown } | null)?.aggregateId));
    }
    const made = new Set(created.keys());
    // Without an answer, the command may have been made: taking back the others could break what was saved (a plan
    // without its workouts). Nothing is undone, and another touch goes on with the same keys.
    const isUnknown = failure === 'failed';
    // The last one first. In a list of changes, what was made stays; a refused proposal is saved whole or not at all.
    for (const index of failure && proposal && !isUnknown ? [...made].toReversed() : []) {
      const undo = steps[index]?.undo;
      const { state } = undo ? await send(undo, `${keyOf(index)}-undo`) : { state: 'failed' };
      // Gone already: someone deleted it meanwhile.
      if (state !== 'ok' && state !== 'not_found') continue;
      made.delete(index);
      entries[index] = { ...(entries[index] as ActionEntry), undoneAt: clock.now().toISOString() };
    }
    // Before the action is closed: when this fails, a later touch goes on, and completes the record with the same keys.
    await Promise.all(entries.map((entry, index) => record(actionIdOf(pendingActionId, index), entry)));
    if (!failure) {
      const saved = proposal ? withCard(message, pendingActionId, { state: 'saved', link: linkOf(proposal.link, created) }) : message;
      await conversations.finishAction(userId, { ...action, state: 'done' }, withParts(saved, [...cards, ...toGoOn(action, buttons), ...notices]));
      return { state: decidedAs(action, true) };
    }
    if (proposal && made.size > 0) alert('proposal.not_undone', { pending_action_id: pendingActionId, left: made.size });
    if (proposal && (isUnknown || made.size === 0)) {
      await waitAgain(userId, action, { message, updatedAt }, { failure, made, buttons, undone: !isUnknown && created.length > 0 });
      return { state: 'failed' };
    }
    // Another touch would save it twice.
    const over = proposal ? withCard(message, pendingActionId, { state: 'discarded' }) : message;
    await conversations.finishAction(userId, { ...action, state: 'failed' }, withParts(over, [...cards, ...unfinished(action, made, failure, buttons), ...notices]));
    return { state: 'failed' };
  };

  const isShownExpired = async (userId: string, { conversationId, pendingActionId }: PendingAction): Promise<boolean> => {
    const found = await conversations.find(userId, conversationId);
    const parts = found ? currentCards(found, clock.now()).flatMap((message) => message.parts) : [];
    return parts.some((part) => part.pendingActionId === pendingActionId && part.state === 'expired');
  };

  /** The touch came after another one: the answer is what already happened. */
  const alreadyDecided = async (caller: Caller, action: PendingAction, decision: 'confirm' | 'reject', alert: Alert): Promise<Resolution> => {
    switch (action.state) {
      // Another request came after it: the touch is told what the conversation shows.
      case 'pending':
        return { state: action.proposal && (await isShownExpired(caller.userId, action)) ? 'expired' : decidedAs(action, false) };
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
        return execute(caller, action, shown, await memberOf(caller, action), alert);
      }
    }
  };

  return async (caller: Caller, { pendingActionId, decision }: { readonly pendingActionId: string; readonly decision: 'confirm' | 'reject' }, alert: Alert): Promise<Resolution> => {
    const { userId } = caller;
    const action = await conversations.findAction(userId, pendingActionId);
    // Same answer for one that never existed, is of someone else, had its conversation deleted, or is too old to be stored.
    if (!action) return { state: 'expired' };
    if (action.state !== 'pending') return alreadyDecided(caller, action, decision, alert);
    const now = clock.now();
    if (isExpired(action.expiresAt, now)) return { state: 'expired' };

    const confirmed = decision === 'confirm';
    if (confirmed && action.proposal?.saveEnabled === false) throw new ConflictError('Something in this proposal has to be solved first.', 'proposal-incomplete');
    const member = confirmed ? await memberOf(caller, action) : undefined;
    const before = await cardMessage(userId, action);
    if (!before) return { state: decidedAs(action, false) };
    const decided: PendingAction = confirmed ? { ...action, state: 'confirmed', confirmedAt: now.toISOString() } : { ...action, state: 'cancelled' };
    const message = withCard(before.message, pendingActionId, { state: decidedAs(action, confirmed) });
    if (!(await conversations.decideAction(userId, decided, confirmed ? { ...message, executingUntil: executingUntil(decided) } : message))) return alreadyDecided(caller, (await conversations.findAction(userId, pendingActionId)) ?? action, decision, alert);
    if (member) return execute(caller, decided, { message, updatedAt: before.updatedAt }, member, alert);
    // Already tried: the record says what each step became, and some of it may have stayed made.
    if (action.confirmedAt) return { state: decidedAs(action, false) };
    const { conversationId, familyId, actor } = action;
    const record = recorder({ caller, member: { familyId, ...actor }, conversationId });
    await Promise.all(action.steps.map((step, index) => record(actionIdOf(pendingActionId, index), { ...entryOf(step), ...(action.proposal ? { confirmation: 'proposal' as const } : {}), outcome: 'cancelled' })));
    return { state: decidedAs(action, false) };
  };
};
