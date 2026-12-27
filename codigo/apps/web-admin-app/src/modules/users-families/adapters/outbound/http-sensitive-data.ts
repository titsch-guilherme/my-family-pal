// The reveal in the management API: codigo/contratos/family/admin/commands/AdminRevealSensitiveData.v1.json.
import { command, type HttpClient } from '@mfp/web-networking';
import type { SensitiveData } from '../../domain/reveal.ts';

const NAME = { service: 'family', name: 'AdminRevealSensitiveData' } as const;

export function createHttpSensitiveData(http: HttpClient): SensitiveData {
  return {
    async reveal({ familyId, memberId }, reason) {
      const body = { familyId, memberId, reason: { category: reason.kind, text: reason.text } };
      // The dialog already said what happens, so the operator confirms once and the two steps go one after the other.
      const { result: preview } = await command<{ readonly confirmationId: string }>(http, { ...NAME, body: { ...body, dryRun: true } });
      if (!preview) throw new Error('preview without result');
      const { confirmationId } = preview;
      const { result } = await command<{ readonly revealedUntil: string }>(http, { ...NAME, body: { ...body, confirmationId }, idempotencyKey: confirmationId });
      if (!result) throw new Error('reveal without result');
      return new Date(result.revealedUntil);
    },
  };
}
