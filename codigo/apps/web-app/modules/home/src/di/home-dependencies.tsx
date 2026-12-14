// Composition of the home module: the HTTP gateway, or the fake of the local build with the `dev.fakeAdapters` flag
// (ADR-0067). Only this layer knows adapters and application at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpHomeGateway } from '../adapters/outbound/http-home-gateway.ts';
import type { HomeGateway } from '../domain/home-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

const HomeContext = createContext<HomeGateway | null>(null);

/** `gateway` lets tests inject a fake. */
export function HomeDependenciesProvider(props: { readonly gateway?: HomeGateway; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway } = props;
  const value = useMemo(() => gateway ?? (fakes ? fakes.gateway() : createHttpHomeGateway(http)), [gateway, fakes, http]);
  return <HomeContext.Provider value={value}>{props.children}</HomeContext.Provider>;
}

export function useHomeGateway(): HomeGateway {
  const value = useContext(HomeContext);
  if (!value) throw new Error('HomeDependenciesProvider ausente');
  return value;
}
