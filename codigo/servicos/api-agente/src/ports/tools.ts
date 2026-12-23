import type { MessagePart } from '../domain/conversation.ts';
import type { ActionDraft, ActionStep, PendingCommand } from '../domain/pending-action.ts';
import type { Locale } from '../domain/message-request.ts';
import type { ChatRole } from '../domain/suggestions.ts';
import type { Caller } from './caller.ts';
import type { ToolSpec } from './language-model.ts';
import type { MemberContext } from './member-context.ts';

/** `denied` and `rejected` do not change by repeating; `failed` already includes the automatic repetition. */
export type ToolOutcome =
  | { readonly state: 'ok'; readonly result: unknown }
  /** Changed without confirmation. Whoever records the action gives the card its `actionId`. */
  | { readonly state: 'done'; readonly card: MessagePart }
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
}

export interface AssistantTool extends ToolSpec {
  /** `confirmed`: `run` only proposes the change. `direct`: `run` makes it, and `propose` is for when it is part of a long list. */
  readonly change?: 'confirmed' | 'direct';
  /** What a `direct` change is, before it is made: goes to the record of actions. */
  describe?(context: ToolContext, args: Readonly<Record<string, unknown>>): Pick<ActionStep, 'line' | 'target'>;
  /** Problems of the arguments against the contract; empty when they conform. */
  validate(args: unknown): readonly string[];
  /** `idempotencyKey`: of this call, for one that changes something. */
  run(context: ToolContext, args: Readonly<Record<string, unknown>>, idempotencyKey: string): Promise<ToolOutcome>;
  propose?(context: ToolContext, args: Readonly<Record<string, unknown>>): Promise<ToolOutcome>;
}

/** Tools generated from the published contracts (ADR-0052 §3). */
export interface ToolCatalog {
  readonly version: string;
  /** Only what the role can use. The final authorization is of the destination service (RN-IA-LIMITES-004). */
  offeredTo(role: ChatRole): readonly AssistantTool[];
}

/** Sends out a command the person confirmed, with their token of now. The same key never executes twice. */
export interface CommandSender {
  send(command: PendingCommand, options: { readonly caller: Caller; readonly member: MemberContext; readonly conversationId: string; readonly idempotencyKey: string }): Promise<ToolOutcome>;
}
