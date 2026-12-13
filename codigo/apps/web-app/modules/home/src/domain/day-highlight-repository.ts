import type { DayHighlight } from './day-highlight.ts';

/** Outbound port of the home module. The HTTP adapter comes when the contract exists in codigo/contratos. */
export interface DayHighlightRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly DayHighlight[]>;
}
