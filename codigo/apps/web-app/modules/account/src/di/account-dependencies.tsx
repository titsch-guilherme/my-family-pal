// Composition of the account module: HTTP gateway, or the fake one with the `dev.fakeAdapters` flag.
import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeAccountGateway } from '../adapters/outbound/fake-account-gateway.ts';
import { createHttpAccountGateway } from '../adapters/outbound/http-account-gateway.ts';
import { createAccountUseCases, type AccountUseCases } from '../application/account-use-cases.ts';
import type { AccountGateway } from '../domain/account-gateway.ts';

const AccountContext = createContext<AccountUseCases | null>(null);
let fake: AccountGateway | undefined;

export function AccountDependenciesProvider(props: { readonly gateway?: AccountGateway; readonly children?: ReactNode }) {
  const outer = useContext(AccountContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateway } = props;
  const useCases = useMemo(
    () => (!gateway && outer ? outer : createAccountUseCases(gateway ?? (useFake ? (fake ??= createFakeAccountGateway(undefined, 150)) : createHttpAccountGateway(http)))),
    [gateway, outer, useFake, http],
  );
  return <AccountContext.Provider value={useCases}>{props.children}</AccountContext.Provider>;
}

export function useAccountUseCases(): AccountUseCases {
  const value = useContext(AccountContext);
  if (!value) throw new Error('AccountDependenciesProvider ausente');
  return value;
}
