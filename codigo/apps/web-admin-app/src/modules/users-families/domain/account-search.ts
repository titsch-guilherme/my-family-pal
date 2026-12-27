// Search of users and families (RF-BKO-VISAO-001). No React, HTTP or browser: checked by tests/architecture.test.ts (R2).

export type AccountStatus = 'active' | 'blocked';
export type FamilyRole = 'admin' | 'member' | 'pending' | 'dependent';

interface Hit {
  readonly id: string;
  readonly name: string;
  readonly status: AccountStatus;
  readonly lastAccessAt: Date | null;
}
export interface UserHit extends Hit {
  readonly kind: 'user';
  readonly email: string;
  readonly familyId: string | null;
  readonly familyName: string | null;
  readonly familyRole: FamilyRole | null;
}
export interface FamilyHit extends Hit {
  readonly kind: 'family';
  readonly memberCount: number;
  readonly createdAt: Date | null;
}
export type AccountHit = UserHit | FamilyHit;

export type SearchFilter = 'all' | 'users' | 'families' | 'blocked';
export const SEARCH_FILTERS: readonly SearchFilter[] = ['all', 'users', 'families', 'blocked'];

/** RN-BKO-VISAO-001: the server refuses anything shorter. */
export const MIN_TERM_LENGTH = 3;

export interface AccountSearch {
  readonly term: string;
  readonly filter: SearchFilter;
}

/** The term as it is searched, or `null` when it is too short. */
export const searchableTerm = (typed: string): string | null => {
  const term = typed.trim();
  return term.length >= MIN_TERM_LENGTH ? term : null;
};

export interface AccountPage {
  readonly hits: readonly AccountHit[];
  readonly nextCursor: string | null;
}

/** Outbound port. The server writes each search, with its term, to the audit trail. */
export interface AccountDirectory {
  search(search: AccountSearch, options?: { readonly cursor?: string | undefined; readonly signal?: AbortSignal }): Promise<AccountPage>;
}

/** The family whose id was pasted: the search goes straight to its record. */
export const pastedFamily = (search: AccountSearch, page: AccountPage): FamilyHit | undefined =>
  page.hits.find((hit): hit is FamilyHit => hit.kind === 'family' && hit.id === search.term);
