import type { DayHighlight } from './day-highlight.ts';

/** Porta de saída do módulo home. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface DayHighlightRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly DayHighlight[]>;
}
