import type { SensitiveActions } from './sensitive-action.ts';

export interface Passkey {
  readonly id: string;
  /** Given by the managed login when it was registered. */
  readonly name: string;
  readonly createdAt: Date;
}

/** Port: the passkeys of the signed-in operator; the action is to remove that one (RF-BKO-ACESSO-008). */
export interface OwnPasskeys extends SensitiveActions<Passkey> {
  /** Newest first. */
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly Passkey[]>;
}
