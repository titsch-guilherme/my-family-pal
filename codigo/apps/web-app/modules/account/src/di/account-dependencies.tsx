// Composição do módulo account. Enquanto não houver contrato HTTP, usa sempre o adaptador fake.

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeAccountPreferenceRepository } from '../adapters/outbound/fake-account-preference-repository.ts';
import { createListAccountPreferences, type ListAccountPreferences } from '../application/list-account-preferences.ts';
import type { AccountPreferenceRepository } from '../domain/account-preference-repository.ts';

export interface AccountUseCases {
  readonly listAccountPreferences: ListAccountPreferences;
}

const AccountContext = createContext<AccountUseCases | null>(null);

export function AccountDependenciesProvider(props: { readonly repository?: AccountPreferenceRepository; readonly children?: ReactNode }) {
  const { repository } = props;
  const useCases = useMemo(() => ({ listAccountPreferences: createListAccountPreferences({ repository: repository ?? createFakeAccountPreferenceRepository() }) }), [repository]);
  return <AccountContext.Provider value={useCases}>{props.children}</AccountContext.Provider>;
}

export function useAccountUseCases(): AccountUseCases {
  const value = useContext(AccountContext);
  if (!value) throw new Error('AccountDependenciesProvider ausente');
  return value;
}
