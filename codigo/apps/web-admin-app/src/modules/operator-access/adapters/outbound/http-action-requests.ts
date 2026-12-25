// AdminGetActionRequest and AdminApproveActionRequest (codigo/contratos/backoffice/admin).
import { command, HttpError, query, type HttpClient } from '@mfp/web-networking';
import type { ActionRequests } from '../../domain/action-request.ts';

interface AdminGetActionRequestDto {
  readonly requestId: string;
  readonly client: string;
  readonly target: { readonly label: string };
  readonly effect: string;
  readonly reason: { readonly text: string } | null;
  readonly approved: boolean;
  readonly expiresAt: string;
}

const codeOf = (error: unknown): string | undefined => (error instanceof HttpError ? error.problem?.code : undefined);
const isGone = (error: unknown): boolean => codeOf(error) === 'action_request_not_found';

export function createHttpActionRequests(http: HttpClient): ActionRequests {
  return {
    async find(id, options) {
      try {
        const dto = await query<AdminGetActionRequestDto>(http, {
          service: 'backoffice',
          name: 'AdminGetActionRequest',
          params: { requestId: id },
          ...(options?.signal ? { signal: options.signal } : {}),
        });
        const { client, target, effect, reason, approved, expiresAt } = dto;
        return { id, client, target: target.label, effect, reason: reason?.text ?? null, approved, expiresAt: new Date(expiresAt) };
      } catch (error) {
        if (isGone(error)) return null;
        throw error;
      }
    },
    async approve(id) {
      try {
        await command(http, { service: 'backoffice', name: 'AdminApproveActionRequest', body: { requestId: id } });
        return 'approved';
      } catch (error) {
        if (isGone(error)) return 'gone';
        if (codeOf(error) === 'reauth_required') return 'sign-in-needed';
        throw error;
      }
    },
  };
}
