// AdminListMyPasskeys and AdminRemoveMyPasskey (codigo/contratos/backoffice/admin).
import { query, type HttpClient } from '@mfp/web-networking';
import type { OwnPasskeys, Passkey } from '../../domain/passkey.ts';
import { createHttpSensitiveActions } from './http-sensitive-actions.ts';

interface AdminListMyPasskeysDto {
  readonly items: readonly { readonly passkeyId: string; readonly name: string; readonly createdAt: string }[];
}

export function createHttpOwnPasskeys(http: HttpClient): OwnPasskeys {
  return {
    async list(options) {
      const { items } = await query<AdminListMyPasskeysDto>(http, { service: 'backoffice', name: 'AdminListMyPasskeys', ...(options?.signal ? { signal: options.signal } : {}) });
      return items.map(({ passkeyId, name, createdAt }) => ({ id: passkeyId, name, createdAt: new Date(createdAt) }));
    },
    ...createHttpSensitiveActions<Passkey>(http, { commandOf: ({ id }) => ({ name: 'AdminRemoveMyPasskey', body: { passkeyId: id } }) }),
  };
}
