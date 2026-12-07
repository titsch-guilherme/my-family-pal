import type { FamilyRecord } from './family-record.ts';
import type { SearchTerm } from './search-term.ts';

/**
 * Porta de saída: diretório administrativo de famílias (API do backoffice).
 * A busca e a abertura de ficha são registradas na trilha de auditoria pelo servidor (RN-BKO-USUARIO-003/007).
 */
export interface FamilyDirectory {
  search(term: SearchTerm, options?: { readonly signal?: AbortSignal }): Promise<readonly FamilyRecord[]>;
}
