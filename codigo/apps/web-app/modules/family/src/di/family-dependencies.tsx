// Composition of the module: picks the gateway (HTTP, or the fake of the local build with the `dev.fakeAdapters` flag,
// ADR-0067) and creates
// the use cases. Only this layer knows adapters and application at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpFamilyGateway } from '../adapters/outbound/http-family-gateway.ts';
import { createFamilyUseCases, type FamilyUseCases } from '../application/family-use-cases.ts';
import type { FamilyGateway } from '../domain/family-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

const FamilyContext = createContext<FamilyUseCases | null>(null);

/**
 * Provider of the module. `gateway` lets tests inject a fake; without it, a provider nested in another one
 * reuses the outer use cases (the module mounts one provider per route tree).
 */
export function FamilyDependenciesProvider(props: { readonly gateway?: FamilyGateway; readonly children?: ReactNode }) {
  const outer = useContext(FamilyContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway } = props;
  const useCases = useMemo(
    () =>
      !gateway && outer
        ? outer
        : createFamilyUseCases(gateway ?? (fakes ? fakes.gateway() : createHttpFamilyGateway(http))),
    [gateway, outer, fakes, http],
  );
  return <FamilyContext.Provider value={useCases}>{props.children}</FamilyContext.Provider>;
}

export function useFamilyUseCases(): FamilyUseCases {
  const value = useContext(FamilyContext);
  if (!value) throw new Error('FamilyDependenciesProvider ausente');
  return value;
}
