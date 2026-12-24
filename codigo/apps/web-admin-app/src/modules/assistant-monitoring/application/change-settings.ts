import {
  partsOf,
  SettingsRefusal,
  type AssistantSettings,
  type PartPreview,
  type PendingChangeStore,
  type PreparedChange,
  type SettingsEdit,
} from '../domain/settings.ts';

/** `sign-in`: the change waits in the store until the operator signs in again; `resume` then executes it. */
export type ChangeOutcome = { readonly status: 'done' } | { readonly status: 'sign-in'; readonly confirmationId: string };

export interface ChangeSettings {
  /** Previews every part; nothing changes yet. */
  prepare(edit: SettingsEdit): Promise<PreparedChange>;
  confirm(change: PreparedChange): Promise<ChangeOutcome>;
  /** The change that waited for this sign-in, or `null` when there is none for it. */
  waiting(confirmationId: string | null): PreparedChange | null;
  resume(change: PreparedChange): Promise<void>;
}

const reasonOf = (error: unknown) => (error instanceof SettingsRefusal ? error.reason : null);

export function createChangeSettings(deps: { readonly settings: AssistantSettings; readonly pending: PendingChangeStore; readonly now: () => number }): ChangeSettings {
  const { settings, pending, now } = deps;

  /** Executes the parts in order; returns the ones that still need a recent sign-in. */
  const execute = async ({ edit, parts }: PreparedChange): Promise<readonly PartPreview[]> => {
    for (const [index, { part, confirmationId }] of parts.entries()) {
      try {
        await settings.execute(edit, part, confirmationId);
      } catch (error) {
        const reason = reasonOf(error);
        // The recent sign-in ran out between the two steps: the API keeps the confirmation for the next one.
        if (reason === 'sign-in-needed') return parts.slice(index);
        const partDone = index > 0 || parts.length < partsOf(edit).length;
        throw partDone && reason !== 'outcome-unknown' ? new SettingsRefusal('saved-in-part', { cause: error }) : error;
      }
    }
    return [];
  };

  return {
    async prepare(edit) {
      return { edit, parts: await Promise.all(partsOf(edit).map((part) => settings.prepare(edit, part))) };
    },
    async confirm(change) {
      const left = change.parts.some((part) => part.signInNeeded) ? change.parts : await execute(change);
      const [next] = left;
      if (!next) return { status: 'done' };
      pending.save({ ...change, parts: left });
      return { status: 'sign-in', confirmationId: next.confirmationId };
    },
    waiting(confirmationId) {
      // Taken even when it is for another sign-in: a change the operator gave up on must never run later.
      const kept = pending.take();
      return kept?.parts[0]?.confirmationId === confirmationId ? kept : null;
    },
    async resume(change) {
      const expired = change.parts.some((part) => part.expiresAt.getTime() <= now());
      const left = expired ? change.parts : await execute(change);
      // Asking to sign in again here could go round in circles: tell the operator what did not change.
      if (left.length > 0) throw new SettingsRefusal(left.length < partsOf(change.edit).length ? 'saved-in-part' : 'not-done');
    },
  };
}
