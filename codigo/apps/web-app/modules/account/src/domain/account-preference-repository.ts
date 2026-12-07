import type { AccountPreference } from './account-preference.ts';

/** Porta de saída do módulo account. O adaptador HTTP entra quando o contrato existir em codigo/contratos. */
export interface AccountPreferenceRepository {
  list(options?: { readonly signal?: AbortSignal }): Promise<readonly AccountPreference[]>;
}
