// Composition of the foods module: picks the gateway (HTTP, or the fake of the local build with the `dev.fakeAdapters`
// flag, ADR-0067) and the clock. Only this layer knows adapters and the domain at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpFoodsGateway } from '../adapters/outbound/http-foods-gateway.ts';
import type { FoodsGateway } from '../domain/foods-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

const FoodsContext = createContext<FoodsGateway | null>(null);
/** Clock of the screens: the real one, or the example data's "today" with the fake of the local build. */
const ClockContext = createContext<() => Date>(() => new Date());

export function FoodsDependenciesProvider(props: { readonly gateway?: FoodsGateway; readonly now?: () => Date; readonly children?: ReactNode }) {
  const outer = useContext(FoodsContext);
  const outerClock = useContext(ClockContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway, now } = props;
  const value = useMemo(() => (!gateway && outer ? outer : (gateway ?? (fakes ? fakes.gateway() : createHttpFoodsGateway(http)))), [gateway, outer, fakes, http]);
  const clock = now ?? (!gateway && outer ? outerClock : (fakes?.now ?? outerClock));
  return (
    <ClockContext.Provider value={clock}>
      <FoodsContext.Provider value={value}>{props.children}</FoodsContext.Provider>
    </ClockContext.Provider>
  );
}

export const useNow = () => useContext(ClockContext);

export function useFoodsGateway(): FoodsGateway {
  const value = useContext(FoodsContext);
  if (!value) throw new Error('FoodsDependenciesProvider is missing');
  return value;
}
