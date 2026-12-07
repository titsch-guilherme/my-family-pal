import { sortAccountPreferences, type AccountPreference } from '../domain/account-preference.ts';
import type { AccountPreferenceRepository } from '../domain/account-preference-repository.ts';

export type ListAccountPreferences = (options?: { readonly signal?: AbortSignal }) => Promise<readonly AccountPreference[]>;

/** Caso de uso placeholder (01-identidade-e-familia/capacidades/autenticacao-google). */
export function createListAccountPreferences(deps: { readonly repository: AccountPreferenceRepository }): ListAccountPreferences {
  return async (options) => sortAccountPreferences(await deps.repository.list(options));
}
