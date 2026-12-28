import type { ActionRecord } from '../domain/action-record.ts';

/** Whose actions: the ones a person asked for, or the ones about a member of a family, whoever asked. */
export type ActionScope = { readonly userId: string } | { readonly familyId: string; readonly memberId: string };

/** Record of the actions, apart from the conversations: deleting one of those keeps it (RN-IA-CONVERSA-010). */
export interface ActionLog {
  /** The same `actionId` again replaces what was there. */
  write(record: ActionRecord): Promise<void>;
  /** Keeps what is there, when the `actionId` is already on record. */
  writeOnce(record: ActionRecord): Promise<void>;
  /** A change this person asked for. */
  find(userId: string, actionId: string): Promise<ActionRecord | undefined>;
  /** Changes with an outcome and a summary, newest first. */
  list(scope: ActionScope, options: { readonly after: string; readonly before?: string; readonly limit: number }): Promise<readonly ActionRecord[]>;
}
