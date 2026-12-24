// Search term (RN-BKO-USUARIO-003): exact e-mail, identifier or family name.
// No general listing: short or empty terms are rejected.

export type SearchTermKind = 'email' | 'id' | 'name';

export interface SearchTerm {
  readonly kind: SearchTermKind;
  readonly value: string;
}

export type SearchTermError = 'empty' | 'too-short';

export type ParsedSearchTerm = { readonly ok: true; readonly term: SearchTerm } | { readonly ok: false; readonly error: SearchTermError };

export const MIN_NAME_LENGTH = 3;
/** Cap of results per search (RN-BKO-USUARIO-003). */
export const SEARCH_LIMIT = 50;

// Provisional format of the family identifier until the administrative contract exists.
const FAMILY_ID = /^fam_[a-z0-9]{4,}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseSearchTerm(raw: string): ParsedSearchTerm {
  const value = raw.trim();
  if (value === '') return { ok: false, error: 'empty' };
  if (EMAIL.test(value)) return { ok: true, term: { kind: 'email', value: value.toLowerCase() } };
  if (FAMILY_ID.test(value)) return { ok: true, term: { kind: 'id', value } };
  if (value.length < MIN_NAME_LENGTH) return { ok: false, error: 'too-short' };
  return { ok: true, term: { kind: 'name', value } };
}
