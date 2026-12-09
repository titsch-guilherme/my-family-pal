import { command, isHttpError, type HttpClient } from '@mfp/web-networking';
import type { WaitlistGateway } from '../../domain/waitlist.ts';

/** Problem code of a 422 answer (`code`, or the last segment of `type`). */
function problemCode(error: unknown): string | null {
  if (!isHttpError(error) || error.status !== 422 || !error.problem) return null;
  return error.problem.code ?? error.problem.type.split('/').pop() ?? null;
}

/** Public commands of `servico-lista-de-espera`: `POST /api/waitlist/v1/commands/*`, no Authorization. */
export function createHttpWaitlistGateway(http: HttpClient): WaitlistGateway {
  return {
    async join(request) {
      try {
        await command(http, { service: 'waitlist', name: 'JoinWaitlist', body: request });
        return 'accepted';
      } catch (error) {
        if (problemCode(error) === 'waitlist-closed') return 'closed';
        throw error;
      }
    },
    async confirm(token) {
      try {
        await command(http, { service: 'waitlist', name: 'ConfirmWaitlistEmail', body: { token } });
        return 'confirmed';
      } catch (error) {
        if (problemCode(error) === 'waitlist-link-unavailable') return 'unavailable';
        throw error;
      }
    },
    async leave(token) {
      await command(http, { service: 'waitlist', name: 'LeaveWaitlist', body: { token } });
    },
  };
}
