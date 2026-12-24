// Module composition: the management API, or the local fake with `dev.fakeAdapters` (ADR-0067).
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpAccountDirectory } from '../adapters/outbound/http-account-directory.ts';
import type { AccountDirectory } from '../domain/account-search.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

export interface UsersFamiliesDependencies {
  readonly accounts: AccountDirectory;
}

const Context = createContext<UsersFamiliesDependencies | null>(null);

export function UsersFamiliesDependenciesProvider(props: { readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const local = useLocalAdapters();
  const value = useMemo(() => ({ accounts: local ? local.accounts() : createHttpAccountDirectory(http) }), [local, http]);
  return <Context.Provider value={value}>{props.children}</Context.Provider>;
}

export function useUsersFamiliesDependencies(): UsersFamiliesDependencies {
  const value = useContext(Context);
  if (!value) throw new Error('UsersFamiliesDependenciesProvider missing');
  return value;
}
