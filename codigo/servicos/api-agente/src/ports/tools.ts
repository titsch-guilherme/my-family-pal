import type { MessagePart } from '../domain/conversation.ts';
import type { ActionDraft, ActionStep, PendingCommand } from '../domain/pending-action.ts';
import type { Locale } from '../domain/message-request.ts';
import type { ChatRole } from '../domain/suggestions.ts';
import type { Caller } from './caller.ts';
import type { ToolSpec } from './language-model.ts';
import type { MemberContext } from './member-context.ts';

/**
 * `shown`: parts the system adds to the answer, after the card if there is one, such as a button of the device. The model does not get them.
 * `denied` and `rejected` do not change by repeating; `failed` already includes the automatic repetition.
 */
export type ToolOutcome =
  | { readonly state: 'ok'; readonly result: unknown; readonly shown?: readonly MessagePart[] }
  /** Changed without confirmation. Whoever records the action gives the card its `actionId`, and its "Desfazer" when there is an `undo`. */
  | { readonly state: 'done'; readonly card: MessagePart; readonly undo?: PendingCommand; readonly shown?: readonly MessagePart[] }
  /** Nothing was changed: the action waits for the touch of the person. */
  | { readonly state: 'to_confirm'; readonly draft: ActionDraft }
  /** `reason`: why, for the model to explain. */
  | { readonly state: 'denied' | 'rejected' | 'not_found' | 'failed'; readonly reason?: string };

/** What the model never chooses: on whose behalf, in which family and language, and from which conversation. */
export interface ToolContext {
  readonly caller: Caller;
  readonly member: MemberContext;
  readonly locale: Locale;
  readonly conversationId: string;
  readonly now: Date;
  /** Local date of the person (YYYY-MM-DD). */
  readonly today: string;
}

/** A change about to be made: what it is goes on record first. */
export interface PreparedChange extends Pick<ActionStep, 'line' | 'record' | 'target'> {
  /** `idempotencyKey`: of this call. */
  readonly make: (idempotencyKey: string) => Promise<ToolOutcome>;
}

export interface AssistantTool extends ToolSpec {
  /** `confirmed`: `run` only proposes the change. `direct`: `prepare` makes it, and `run` proposes it, for when it is part of a long list. */
  readonly change?: 'confirmed' | 'direct';
  /** Only of a `direct` change. An outcome instead: it cannot be made. */
  prepare?(context: ToolContext, args: Readonly<Record<string, unknown>>): Promise<PreparedChange | ToolOutcome>;
  /** Problems of the arguments against the contract; empty when they conform. */
  validate(args: unknown): readonly string[];
  /** Changes nothing. */
  run(context: ToolContext, args: Readonly<Record<string, unknown>>): Promise<ToolOutcome>;
}

/** Tools generated from the published contracts (ADR-0052 §3). */
export interface ToolCatalog {
  readonly version: string;
  /** Only what the role can use, and what needs a photo only where there are photos. The final authorization is of the destination service (RN-IA-LIMITES-004). */
  offeredTo(role: ChatRole, hasPhotos?: boolean): readonly AssistantTool[];
}

/** Sends out a command the person confirmed, with their token of now. The same key never executes twice. */
export interface CommandSender {
  send(command: PendingCommand, options: { readonly caller: Caller; readonly member: MemberContext; readonly conversationId: string; readonly idempotencyKey: string }): Promise<ToolOutcome>;
}
