// The search in the management API: codigo/contratos/family/admin/queries/AdminSearchAccounts.v1.json.
import { query, type HttpClient } from '@mfp/web-networking';
import type { AccountDirectory, AccountHit, AccountStatus, FamilyRole, SearchFilter } from '../../domain/account-search.ts';

export interface AccountDto {
  readonly kind: 'user' | 'family';
  readonly id: string;
  readonly name: string;
  readonly email?: string | null;
  readonly familyId?: string | null;
  readonly familyName?: string | null;
  readonly familyRole?: FamilyRole | null;
  readonly memberCount?: number | null;
  readonly createdAt?: string | null;
  readonly status: AccountStatus;
  readonly lastAccessAt?: string | null;
}

const FILTER = {
  all: { kind: 'all', status: 'any' },
  users: { kind: 'user', status: 'any' },
  families: { kind: 'family', status: 'any' },
  blocked: { kind: 'all', status: 'blocked' },
} as const satisfies Record<SearchFilter, object>;

const dateOf = (value: string | null | undefined): Date | null => (value ? new Date(value) : null);

export const hitOf = (dto: AccountDto): AccountHit => {
  const common = { id: dto.id, name: dto.name, status: dto.status, lastAccessAt: dateOf(dto.lastAccessAt) };
  return dto.kind === 'family'
    ? { ...common, kind: 'family', memberCount: dto.memberCount ?? 0, createdAt: dateOf(dto.createdAt) }
    : { ...common, kind: 'user', email: dto.email ?? '', familyId: dto.familyId ?? null, familyName: dto.familyName ?? null, familyRole: dto.familyRole ?? null };
};

export function createHttpAccountDirectory(http: HttpClient): AccountDirectory {
  return {
    async search({ term, filter }, options) {
      const page = await query<{ readonly items: readonly AccountDto[]; readonly nextCursor: string | null }>(http, {
        service: 'family',
        name: 'AdminSearchAccounts',
        params: { ...FILTER[filter], ...(options?.cursor ? { cursor: options.cursor } : {}) },
        sensitiveParams: { term },
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      return { hits: page.items.map(hitOf), nextCursor: page.nextCursor };
    },
  };
}
