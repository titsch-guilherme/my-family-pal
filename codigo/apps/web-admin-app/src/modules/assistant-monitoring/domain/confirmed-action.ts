// What the operator confirms in the record of a family or of a person: a preview, then the action with its confirmation.

export interface PreparedAction {
  readonly confirmationId: string;
  readonly expiresAt: Date;
  readonly signInNeeded: boolean;
}

/** Port: both reject with `SettingsRefusal`. */
export interface TwoStepActions<TAction> {
  prepare(action: TAction): Promise<PreparedAction>;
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
