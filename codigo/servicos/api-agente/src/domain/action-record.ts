import type { ActionStep, ConfirmationSummary } from './pending-action.ts';

/** How far back a person sees the actions (RN-IA-LIMITES-015). */
export const VISIBLE_DAYS = 90;

export type ActionOutcome = 'done' | 'declined' | 'failed' | 'cancelled';

/** What the assistant did, tried or had refused (RN-IA-LIMITES-010). It never holds a health value or text of the conversation. */
export interface ActionRecord {
  /** ULID, or the one of the confirmed action and the position in it: time order. Same as in the result card. */
  readonly actionId: string;
  readonly channel: 'assistant';
  readonly kind: 'change' | 'lookup';
  /** UTC, ISO 8601. */
  readonly occurredAt: string;
  readonly userId: string;
  readonly requestedBy: string;
  readonly familyId: string;
  readonly conversationId: string;
  readonly tool: string;
  /** Whose data it is about. A dependent is always the target of their own actions. */
  readonly targetMemberId?: string;
  readonly targetName?: string;
  /** The change in one line, written by the system. Without it, the action was refused before anyone could say what it was. */
  readonly summary?: string;
  readonly confirmation: 'none' | 'confirmed';
  readonly level?: ConfirmationSummary['level'];
  readonly confirmedAt?: string;
  /** Missing while it goes out: if it stays so, nobody knows whether it was made. */
  readonly outcome?: ActionOutcome;
}

/** What one record says besides who, when and where. */
export type ActionEntry = Pick<ActionRecord, 'kind' | 'tool' | 'confirmation'> & Partial<ActionRecord>;

export const actionIdOf = (pendingActionId: string, index: number): string => `${pendingActionId}-${String(index + 1).padStart(2, '0')}`;

export const entryOf = ({ tool, line, level, target }: Pick<ActionStep, 'tool' | 'line' | 'target'> & Partial<ActionStep>): ActionEntry => ({
  kind: 'change',
  tool,
  summary: line,
  ...(level ? { level } : {}),
  ...(target ? { targetMemberId: target.memberId, targetName: target.displayName } : {}),
  confirmation: 'none',
});

/** The oldest instant a person still sees. */
export const visibleAfter = (now: Date): string => new Date(now.getTime() - VISIBLE_DAYS * 24 * 60 * 60_000).toISOString();
