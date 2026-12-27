import { ActionRefusal, type PendingActionStore, type SensitiveActions } from '../domain/sensitive-action.ts';

/** `sign-in`: the action waits in the store until the operator signs in again; `resume` then executes it. */
export type ConfirmOutcome = { readonly status: 'done' } | { readonly status: 'sign-in'; readonly confirmationId: string };

export interface ConfirmAction<TAction> {
  confirm(action: TAction): Promise<ConfirmOutcome>;
  /** The action that waited for this sign-in, or `null` when there is none for it. */
  waiting(confirmationId: string | null): TAction | null;
  resume(action: TAction, confirmationId: string): Promise<void>;
}

const signInNeeded = (error: unknown): boolean => error instanceof ActionRefusal && error.reason === 'sign-in-needed';

export function createConfirmAction<TAction>(deps: { readonly actions: SensitiveActions<TAction>; readonly pending: PendingActionStore<TAction>; readonly now: () => number }): ConfirmAction<TAction> {
  const { actions, pending, now } = deps;
  return {
    async confirm(action) {
      const { id, expiresAt, signInNeeded: needed } = await actions.prepare(action);
      if (!needed) {
        try {
          await actions.execute(action, id);
          return { status: 'done' };
        } catch (error) {
          // The recent sign-in ran out between the two steps: the API keeps the confirmation for the next one.
          if (!signInNeeded(error)) throw error;
        }
      }
      pending.save({ action, confirmationId: id, expiresAt });
      return { status: 'sign-in', confirmationId: id };
    },
    waiting(confirmationId) {
      // Taken even when it is for another sign-in: an action the operator gave up on must never run later.
      const kept = pending.take();
      return kept && kept.confirmationId === confirmationId && kept.expiresAt.getTime() > now() ? kept.action : null;
    },
    async resume(action, confirmationId) {
      try {
        await actions.execute(action, confirmationId);
      } catch (error) {
        // Asking to sign in again here could go round in circles: tell the operator that nothing changed.
        throw signInNeeded(error) ? new ActionRefusal('not-done', { cause: error }) : error;
      }
    },
  };
}
