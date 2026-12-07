// Adaptador fake (dev local, standalone e testes). Dados fictícios.

import type { AccountPreference } from '../../domain/account-preference.ts';
import type { AccountPreferenceRepository } from '../../domain/account-preference-repository.ts';

export const SAMPLE_ACCOUNT_PREFERENCES: readonly AccountPreference[] = [
  { id: 'account-1', title: 'Tema do app' },
  { id: 'account-2', title: 'Notificações' },
  { id: 'account-3', title: 'Privacidade e dados' },
];

export function createFakeAccountPreferenceRepository(items: readonly AccountPreference[] = SAMPLE_ACCOUNT_PREFERENCES): AccountPreferenceRepository {
  return { list: async () => items };
}
