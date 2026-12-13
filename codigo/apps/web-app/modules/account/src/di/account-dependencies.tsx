// Composition of the account module: HTTP gateway, or, only in the local build, the fake one with the `dev.fakeAdapters`
// flag (ADR-0067).
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpAccountGateway } from '../adapters/outbound/http-account-gateway.ts';
import { createAccountUseCases, type AccountUseCases } from '../application/account-use-cases.ts';
import type { AccountGateway } from '../domain/account-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

const AccountContext = createContext<AccountUseCases | null>(null);

export function AccountDependenciesProvider(props: { readonly gateway?: AccountGateway; readonly children?: ReactNode }) {
  const outer = useContext(AccountContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway } = props;
  const useCases = useMemo(
    () => (!gateway && outer ? outer : createAccountUseCases(gateway ?? (fakes ? fakes.gateway() : createHttpAccountGateway(http)))),
    [gateway, outer, fakes, http],
  );
  return <AccountContext.Provider value={useCases}>{props.children}</AccountContext.Provider>;
}

export function useAccountUseCases(): AccountUseCases {
  const value = useContext(AccountContext);
  if (!value) throw new Error('AccountDependenciesProvider ausente');
  return value;
}
