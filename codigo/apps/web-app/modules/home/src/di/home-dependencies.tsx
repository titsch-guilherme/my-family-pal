// Composition of the home module: the HTTP gateway, or the fake of the local build with the `dev.fakeAdapters` flag
// (ADR-0067). Only this layer knows adapters and application at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { browserCelebrationStore } from '../adapters/outbound/browser-celebration-store.ts';
import { createHttpHomeGateway } from '../adapters/outbound/http-home-gateway.ts';
import type { CelebrationStore } from '../domain/celebration-store.ts';
import type { HomeGateway } from '../domain/home-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

interface HomeDependencies {
  readonly gateway: HomeGateway;
  /** Device clock (the local build's fake runs the prototype's clock). */
  readonly clock: () => Date;
  readonly celebrations: CelebrationStore;
}

const systemClock = () => new Date();
const HomeContext = createContext<HomeDependencies | null>(null);

/** `gateway` lets tests inject a fake. */
export function HomeDependenciesProvider(props: { readonly gateway?: HomeGateway; readonly clock?: () => Date; readonly children?: ReactNode }) {
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway, clock } = props;
  const value = useMemo(
    () => ({
      gateway: gateway ?? (fakes ? fakes.gateway() : createHttpHomeGateway(http)),
      celebrations: browserCelebrationStore,
      clock: clock ?? (gateway ? systemClock : fakes?.clock ?? systemClock),
    }),
    [gateway, clock, fakes, http],
  );
  return <HomeContext.Provider value={value}>{props.children}</HomeContext.Provider>;
}

function useHomeDependencies(): HomeDependencies {
  const value = useContext(HomeContext);
  if (!value) throw new Error('HomeDependenciesProvider ausente');
  return value;
}

export const useHomeGateway = (): HomeGateway => useHomeDependencies().gateway;
export const useHomeClock = (): (() => Date) => useHomeDependencies().clock;
export const useCelebrationStore = (): CelebrationStore => useHomeDependencies().celebrations;
