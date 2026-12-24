import { TeamRefusal, type OperatorTeam, type PendingActionStore, type TeamAction } from '../domain/team.ts';

/** `sign-in`: the action waits in the store until the operator signs in again; `resume` then executes it. */
export type ConfirmOutcome = { readonly status: 'done' } | { readonly status: 'sign-in'; readonly confirmationId: string };

export interface ConfirmTeamAction {
  confirm(action: TeamAction): Promise<ConfirmOutcome>;
  /** The action that waited for this sign-in, or `null` when there is none for it. */
  waiting(confirmationId: string | null): TeamAction | null;
  resume(action: TeamAction, confirmationId: string): Promise<void>;
}

const signInNeeded = (error: unknown): boolean => error instanceof TeamRefusal && error.reason === 'sign-in-needed';

export function createConfirmTeamAction(deps: { readonly team: OperatorTeam; readonly pending: PendingActionStore; readonly now: () => number }): ConfirmTeamAction {
  const { team, pending, now } = deps;
  return {
    async confirm(action) {
      const { id, expiresAt, signInNeeded: needed } = await team.prepare(action);
      if (!needed) {
        try {
          await team.execute(action, id);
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
        await team.execute(action, confirmationId);
      } catch (error) {
        // Asking to sign in again here could go round in circles: tell the operator that nothing changed.
        throw signInNeeded(error) ? new TeamRefusal('not-done', { cause: error }) : error;
      }
    },
  };
}
