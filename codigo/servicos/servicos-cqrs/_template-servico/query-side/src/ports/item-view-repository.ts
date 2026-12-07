import type { ItemPage, ItemView } from '../domain/item-view.ts';

/**
 * Porta de saída do query-side. Todo método EXIGE o `familyId` autorizado (ADR-0020): não existe
 * "listar tudo". O adaptador monta a chave `FAMILY#<familyId>`.
 */
export interface ItemViewRepository {
  get(familyId: string, itemId: string): Promise<ItemView | undefined>;
  list(familyId: string, options: { readonly limit: number; readonly nextToken?: string | undefined }): Promise<ItemPage>;
  /**
   * Grava a projeção só se for mais nova que a existente (versão maior). Idempotente:
   * reentregas e eventos fora de ordem retornam `skipped`.
   */
  upsertIfNewer(view: ItemView): Promise<'applied' | 'skipped'>;
}
