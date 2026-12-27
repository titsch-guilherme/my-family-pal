// The two steps of a command of the management API that asks for a recent sign-in.
import { command, HttpError, type HttpClient } from '@mfp/web-networking';
import { ActionRefusal, type RefusalReason, type SensitiveActions } from '../../domain/sensitive-action.ts';

interface PreviewDto {
  readonly confirmationId: string;
  readonly expiresAt: string;
  readonly recentPasskeyRequired: boolean;
}

export interface SensitiveCommands<TAction> {
  readonly commandOf: (action: TAction) => { readonly name: string; readonly body: object };
  /** By the `code` of the problem, those the screen explains. */
  readonly refusals?: Readonly<Record<string, RefusalReason>>;
}

export function createHttpSensitiveActions<TAction>(http: HttpClient, { commandOf, refusals = {} }: SensitiveCommands<TAction>): SensitiveActions<TAction> {
  const refusalOf = (error: unknown, otherwise: RefusalReason): ActionRefusal => {
    if (!(error instanceof HttpError)) return new ActionRefusal(otherwise, { cause: error });
    const code = error.problem?.code;
    const known = code === 'reauth_required' ? 'sign-in-needed' : code ? refusals[code] : undefined;
    return new ActionRefusal(known ?? (error.isClientError ? 'not-done' : otherwise), { cause: error });
  };
  return {
    async prepare(action) {
      const { name, body } = commandOf(action);
      try {
        const { result } = await command<PreviewDto>(http, { service: 'backoffice', name, body: { ...body, dryRun: true } });
        if (!result) throw new Error('preview without result');
        return { id: result.confirmationId, expiresAt: new Date(result.expiresAt), signInNeeded: result.recentPasskeyRequired };
      } catch (error) {
        throw refusalOf(error, 'not-done');
      }
    },
    async execute(action, confirmationId) {
      const { name, body } = commandOf(action);
      try {
        // One key per confirmation: a repeated request never makes the change twice.
        await command(http, { service: 'backoffice', name, body: { ...body, confirmationId }, idempotencyKey: confirmationId });
      } catch (error) {
        throw refusalOf(error, 'outcome-unknown');
      }
    },
  };
}
