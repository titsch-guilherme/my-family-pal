// Termo de busca (RN-BKO-USUARIO-003): e-mail exato, identificador ou nome da família.
// Sem listagem geral: termos curtos ou vazios são rejeitados.

export type SearchTermKind = 'email' | 'id' | 'name';

export interface SearchTerm {
  readonly kind: SearchTermKind;
  readonly value: string;
}

export type SearchTermError = 'empty' | 'too-short';

export type ParsedSearchTerm = { readonly ok: true; readonly term: SearchTerm } | { readonly ok: false; readonly error: SearchTermError };

export const MIN_NAME_LENGTH = 3;
/** Teto de resultados por busca (RN-BKO-USUARIO-003). */
export const SEARCH_LIMIT = 50;

// Formato provisório do identificador de família até o contrato administrativo existir.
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
