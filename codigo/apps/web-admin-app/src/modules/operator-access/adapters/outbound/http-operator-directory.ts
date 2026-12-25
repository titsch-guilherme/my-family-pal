// GET /api/backoffice/v1/queries/AdminGetMyOperator (codigo/contratos/backoffice/admin/queries/AdminGetMyOperator.v1.json).
import { HttpError, query, type HttpClient } from '@mfp/web-networking';
import type { OperatorRole } from '../../domain/operator.ts';
import type { OperatorDirectory } from '../../domain/operator-directory.ts';

interface AdminGetMyOperatorDto {
  readonly operator: {
    readonly operatorId: string;
    readonly name: string;
    readonly email: string;
    readonly roles: readonly OperatorRole[];
    readonly status: 'invited' | 'active' | 'deactivated';
    readonly factors: { readonly passkeys: number };
  };
  readonly sessionExpiresAt: string;
}

export function createHttpOperatorDirectory(http: HttpClient): OperatorDirectory {
  return {
    async current(options) {
      try {
        const { operator, sessionExpiresAt } = await query<AdminGetMyOperatorDto>(http, {
          service: 'backoffice',
          name: 'AdminGetMyOperator',
          ...(options?.signal ? { signal: options.signal } : {}),
        });
        if (operator.status !== 'active') return { status: 'inactive' };
        const { operatorId: id, name, email, roles, factors } = operator;
        return { status: 'active', operator: { id, name, email, roles, sessionExpiresAt: new Date(sessionExpiresAt), hasPasskey: factors.passkeys > 0 } };
      } catch (error) {
        if (error instanceof HttpError && error.status === 401) return { status: 'unauthenticated' };
        if (error instanceof HttpError && error.status === 403) return { status: 'inactive' };
        throw error;
      }
    },
  };
}
