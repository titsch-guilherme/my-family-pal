import type { ActionStep, ConfirmationSummary, PendingCommand } from './pending-action.ts';

/** How far back a person sees the actions (RN-IA-LIMITES-015). */
export const VISIBLE_DAYS = 90;

export type ActionOutcome = 'done' | 'declined' | 'failed' | 'cancelled';

/** What the assistant, or an AI client by the MCP, did, tried or had refused (RN-IA-LIMITES-010, RN-IA-MCP-008). It never holds a health value or text of the conversation. */
export interface ActionRecord {
  /** ULID, or the one of the confirmed action and the position in it: time order. Same as in the result card. */
  readonly actionId: string;
  readonly channel: 'assistant' | 'mcp';
  readonly kind: 'change' | 'lookup';
  /** UTC, ISO 8601. */
  readonly occurredAt: string;
  readonly userId: string;
  readonly requestedBy: string;
  readonly familyId: string;
  /** Only of the assistant: an AI client has its conversation somewhere else. */
  readonly conversationId?: string;
  /** Only of the MCP: the AI client that asked. */
  readonly client?: { readonly name: string };
  readonly tool: string;
  /** Whose data it is about. A dependent is always the target of their own actions. */
  readonly targetMemberId?: string;
  readonly targetName?: string;
  /** The change in one line, written by the system. Without it, the action was refused before anyone could say what it was. */
  readonly summary?: string;
  readonly confirmation: 'none' | 'confirmed' | 'proposal';
  readonly level?: ConfirmationSummary['level'];
  readonly confirmedAt?: string;
  /** Missing while it goes out: if it stays so, nobody knows whether it was made. */
  readonly outcome?: ActionOutcome;
  /** Command that undoes it, with only the id of what was created, and until when (RN-IA-CONVERSA-006). */
  readonly undo?: { readonly command: PendingCommand; readonly until: string };
  readonly undoneAt?: string;
}

/** What one record says besides who, when and where. */
export type ActionEntry = Pick<ActionRecord, 'kind' | 'tool' | 'confirmation'> & Partial<ActionRecord>;

export const actionIdOf = (pendingActionId: string, index: number): string => `${pendingActionId}-${String(index + 1).padStart(2, '0')}`;

export const entryOf = ({ tool, line, record, level, target }: Pick<ActionStep, 'tool' | 'line' | 'target'> & Partial<ActionStep>): ActionEntry => ({
  kind: 'change',
  tool,
  summary: record ?? line,
  ...(level ? { level } : {}),
  ...(target ? { targetMemberId: target.memberId, targetName: target.displayName } : {}),
  confirmation: 'none',
});

/** The oldest instant a person still sees. */
export const visibleAfter = (now: Date): string => new Date(now.getTime() - VISIBLE_DAYS * 24 * 60 * 60_000).toISOString();
