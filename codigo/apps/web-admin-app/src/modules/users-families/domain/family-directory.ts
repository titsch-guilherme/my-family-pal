import type { FamilyRecord } from './family-record.ts';
import type { SearchTerm } from './search-term.ts';

/**
 * Outbound port: administrative directory of families (backoffice API).
 * The search and opening a record are written to the audit trail by the server (RN-BKO-USUARIO-003/007).
 */
export interface FamilyDirectory {
  search(term: SearchTerm, options?: { readonly signal?: AbortSignal }): Promise<readonly FamilyRecord[]>;
}
