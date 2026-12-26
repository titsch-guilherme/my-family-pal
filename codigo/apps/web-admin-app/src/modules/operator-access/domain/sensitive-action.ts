// An action that asks for a recent sign-in (RN-BKO-ACESSO-005), confirmed in two steps (RN-BKO-MCP-004).

/** The API's answer to the preview of an action: what the second step needs. */
export interface Confirmation {
  readonly id: string;
  readonly expiresAt: Date;
  readonly signInNeeded: boolean;
}

/** `outcome-unknown`: the API may have made the change, but its answer never came. */
export type RefusalReason = 'last-admin' | 'already-operator' | 'role-not-allowed' | 'sign-in-needed' | 'not-done' | 'outcome-unknown';

export class ActionRefusal extends Error {
  readonly reason: RefusalReason;

  constructor(reason: RefusalReason, options?: { readonly cause?: unknown }) {
    super(`action refused: ${reason}`, options);
    this.name = 'ActionRefusal';
    this.reason = reason;
  }
}

/** Port: the two steps. Both reject with `ActionRefusal`. */
export interface SensitiveActions<TAction> {
  prepare(action: TAction): Promise<Confirmation>;
  execute(action: TAction, confirmationId: string): Promise<void>;
}

export interface PendingAction<TAction> {
  readonly action: TAction;
  readonly confirmationId: string;
  readonly expiresAt: Date;
}

/** Port: the confirmed action, kept while the operator signs in again in the managed login, which leaves the page. */
export interface PendingActionStore<TAction> {
  save(pending: PendingAction<TAction>): void;
  /** Reads and forgets it. */
  take(): PendingAction<TAction> | null;
}
