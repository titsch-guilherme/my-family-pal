// Composition of the menu module: picks the gateway (HTTP, or the fake of the local build with the `dev.fakeAdapters`
// flag, ADR-0067) and the clock. Only this layer knows adapters and the domain at the same time.

import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createHttpMenuGateway } from '../adapters/outbound/http-menu-gateway.ts';
import type { MenuGateway } from '../domain/menu-gateway.ts';
import { useLocalAdapters } from './local-adapters.local.ts';

const MenuContext = createContext<MenuGateway | null>(null);
/** Clock of the screens: the real one, or the example data's "today" with the fake of the local build. */
const ClockContext = createContext<() => Date>(() => new Date());

export function MenuDependenciesProvider(props: { readonly gateway?: MenuGateway; readonly now?: () => Date; readonly children?: ReactNode }) {
  const outer = useContext(MenuContext);
  const outerClock = useContext(ClockContext);
  const http = useHttpClient('api');
  const fakes = useLocalAdapters();
  const { gateway, now } = props;
  const value = useMemo(() => (!gateway && outer ? outer : (gateway ?? (fakes ? fakes.gateway() : createHttpMenuGateway(http)))), [gateway, outer, fakes, http]);
  const clock = now ?? (!gateway && outer ? outerClock : (fakes?.now ?? outerClock));
  return (
    <ClockContext.Provider value={clock}>
      <MenuContext.Provider value={value}>{props.children}</MenuContext.Provider>
    </ClockContext.Provider>
  );
}

export const useNow = () => useContext(ClockContext);

export function useMenuGateway(): MenuGateway {
  const value = useContext(MenuContext);
  if (!value) throw new Error('MenuDependenciesProvider is missing');
  return value;
}
