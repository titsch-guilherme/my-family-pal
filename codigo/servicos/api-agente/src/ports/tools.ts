import type { ChoiceOption } from '../domain/choice.ts';
import type { MessagePart } from '../domain/conversation.ts';
import type { NoticePart } from '../domain/notices.ts';
import type { ActionDraft, ActionStep, PendingCommand, ProposalDraft } from '../domain/pending-action.ts';
import type { Locale } from '../domain/message-request.ts';
import type { ChatRole } from '../domain/suggestions.ts';
import type { WorkoutContext } from '../domain/workout.ts';
import type { Caller } from './caller.ts';
import type { ToolSpec } from './language-model.ts';
import type { MemberContext } from './member-context.ts';

/**
 * `shown`: parts the system adds to the answer, after the card if there is one: a button of the device, or the card of a query, of which
 * the model is only told what the person sees (RN-IA-CONVERSA-021).
 * `denied` and `rejected` do not change by repeating; `failed` already includes the automatic repetition.
 */
export type ToolOutcome =
  /**
   * `card`: what a command shows after the touch, built by the system from the answer of the service (RN-IA-CONVERSA-006).
   * `shown`: what goes to the conversation and not to the model, such as a button. `notices`: what a command did not do of
   * what was asked.
   */
  | { readonly state: 'ok'; readonly result: unknown; readonly card?: MessagePart; readonly shown?: readonly MessagePart[]; readonly notices?: readonly NoticePart[] }
  /**
   * Changed without confirmation. Whoever records the action gives a result card its `actionId`, and its "Desfazer" when
   * there is an `undo`. `data` is what the model tells the person: all of it without a card, or what the card does not say.
   */
  | { readonly state: 'done'; readonly card?: MessagePart; readonly undo?: PendingCommand; readonly data?: unknown; readonly shown?: readonly MessagePart[]; readonly notices?: readonly NoticePart[] }
  /** Nothing was changed: the action waits for the touch of the person. */
  | { readonly state: 'to_confirm'; readonly draft: ActionDraft }
  /** Nothing was changed: the person reviews it on a card, and saves it or asks for another. */
  | { readonly state: 'proposed'; readonly proposal: ProposalDraft }
  /** The person has to say which one: their touch is the next request. */
  | { readonly state: 'to_choose'; readonly options: readonly ChoiceOption[] }
  /** `reason`: why, for the model to explain. `code`: the one the service refused with. `notices`: what the app says about it by itself. */
  | { readonly state: 'denied' | 'rejected' | 'not_found' | 'failed'; readonly reason?: string; readonly code?: string; readonly notices?: readonly NoticePart[] };

/** What the model never chooses: on whose behalf, in which family and language, and from which conversation. */
export interface ToolContext {
  readonly caller: Caller;
  readonly member: MemberContext;
  readonly locale: Locale;
  readonly conversationId: string;
  readonly now: Date;
  /** Local date of the person (YYYY-MM-DD). */
  readonly today: string;
  /** The channel has no cards: a query gives the answer of its service, as the contract has it. */
  readonly withoutCards?: true;
  /** The workout on the screen of the person, when there is one. */
  readonly workout?: WorkoutContext;
  /** `false`: the person said nothing of a set already done, so none is replaced. Left out by who does not have their words. */
  readonly isOfSetDone?: boolean;
}

/** A change about to be made: what it is goes on record first. */
export interface PreparedChange extends Pick<ActionStep, 'line' | 'record' | 'target'> {
  /** `idempotencyKey`: of this call. */
  readonly make: (idempotencyKey: string) => Promise<ToolOutcome>;
}

export interface AssistantTool extends ToolSpec {
  /** `confirmed`: `run` only proposes the change. `proposal`: the same, with content the assistant put together. `direct`: `prepare` makes it, and `run` proposes it, for when it is part of a long list. */
  readonly change?: 'confirmed' | 'direct' | 'proposal';
  /** Only of a `direct` change. An outcome instead: it cannot be made. */
  prepare?(context: ToolContext, args: Readonly<Record<string, unknown>>): Promise<PreparedChange | ToolOutcome>;
  /** Problems of the arguments against the contract; empty when they conform. */
  validate(args: unknown): readonly string[];
  /** Which rules of the contract the arguments break, for the record: where each one is in the schema, and nothing of what the model wrote. */
  brokenRules?(args: unknown): readonly string[];
  /** Changes nothing. */
  run(context: ToolContext, args: Readonly<Record<string, unknown>>): Promise<ToolOutcome>;
}

/** Tools generated from the published contracts (ADR-0052 §3). */
export interface ToolCatalog {
  readonly version: string;
  /** Only what the role can use, and what needs a photo only for who can send one. The final authorization is of the destination service (RN-IA-LIMITES-004). */
  offeredTo(role: ChatRole, sendsPhotos?: boolean): readonly AssistantTool[];
}

/** Sends out a command the person confirmed, with their token of now. The same key never executes twice. */
export interface CommandSender {
  send(command: PendingCommand, options: { readonly caller: Caller; readonly member: MemberContext; readonly conversationId: string; readonly idempotencyKey: string }): Promise<ToolOutcome>;
}
