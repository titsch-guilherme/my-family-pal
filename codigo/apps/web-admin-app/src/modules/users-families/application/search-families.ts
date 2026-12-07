// Caso de uso: buscar famílias por e-mail, identificador ou nome (RF-BKO-USUARIO-001).

import type { FamilyDirectory } from '../domain/family-directory.ts';
import type { FamilyRecord } from '../domain/family-record.ts';
import { parseSearchTerm, SEARCH_LIMIT, type SearchTerm, type SearchTermError } from '../domain/search-term.ts';

export type SearchFamiliesResult =
  | { readonly status: 'invalid'; readonly error: SearchTermError }
  | { readonly status: 'done'; readonly term: SearchTerm; readonly families: readonly FamilyRecord[] };

export type SearchFamilies = (input: string, options?: { readonly signal?: AbortSignal }) => Promise<SearchFamiliesResult>;

export function createSearchFamilies(deps: { readonly directory: FamilyDirectory }): SearchFamilies {
  return async (input, options) => {
    const parsed = parseSearchTerm(input);
    if (!parsed.ok) return { status: 'invalid', error: parsed.error };
    const found = await deps.directory.search(parsed.term, options);
    return { status: 'done', term: parsed.term, families: found.slice(0, SEARCH_LIMIT) };
  };
}
