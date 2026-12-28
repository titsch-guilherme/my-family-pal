// The two steps of a command of the management API: the preview, then the execution with its confirmation.
import { command, type HttpClient } from '@mfp/web-networking';
import type { TwoStepActions } from '../../domain/confirmed-action.ts';
import { refusalOf } from './refusal.ts';

interface PreviewDto {
  readonly confirmationId: string;
  readonly expiresAt: string;
  readonly recentPasskeyRequired: boolean;
}

export function createHttpTwoSteps<TAction>(
  http: HttpClient,
  service: 'agent' | 'family',
  commandOf: (action: TAction) => { readonly name: string; readonly body: Record<string, unknown> },
): TwoStepActions<TAction> {
  return {
    async prepare(action) {
      const { name, body } = commandOf(action);
      try {
        const { result } = await command<PreviewDto>(http, { service, name, body: { ...body, dryRun: true } });
        if (!result) throw new Error('preview without result');
        return { confirmationId: result.confirmationId, expiresAt: new Date(result.expiresAt), signInNeeded: result.recentPasskeyRequired };
      } catch (error) {
        throw refusalOf(error, 'not-done');
      }
    },
    async execute(action, confirmationId) {
      const { name, body } = commandOf(action);
      try {
        // One key per confirmation: a repeated request never acts twice.
        await command(http, { service, name, body: { ...body, confirmationId }, idempotencyKey: confirmationId });
      } catch (error) {
        throw refusalOf(error, 'outcome-unknown');
      }
    },
  };
}
