// Composition of the menu module: picks the gateway (HTTP or fake, by the `dev.fakeAdapters` flag) and the clock.
// Only this layer knows adapters and the domain at the same time.

import { useFlag } from '@mfp/web-config/react';
import { useHttpClient } from '@mfp/web-networking/react';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { createFakeMenuGateway, createFakeMenuState, type FakePersona } from '../adapters/outbound/fake-menu-gateway.ts';
import { createHttpMenuGateway } from '../adapters/outbound/http-menu-gateway.ts';
import type { MenuGateway } from '../domain/menu-gateway.ts';

const MenuContext = createContext<MenuGateway | null>(null);
/** Clock of the menu screens: the real one, or the example data's "today" with the fake (Saturday 2026-12-12, 16:10). */
const ClockContext = createContext<() => Date>(() => new Date());
export const FAKE_NOW = () => new Date(2026, 11, 12, 16, 10);

let fake: MenuGateway | undefined;
const PERSONA_KEY = 'mfp.dev-fake.foods-persona';

/** Same persona as the foods module (`?persona=dependente` or `?persona=vazio`, kept in sessionStorage). */
function devPersona(): FakePersona {
  try {
    const asked = new URLSearchParams(globalThis.location?.search ?? '').get('persona');
    if (asked) sessionStorage.setItem(PERSONA_KEY, asked);
    const saved = sessionStorage.getItem(PERSONA_KEY);
    return saved === 'dependente' ? 'dependent' : saved === 'vazio' ? 'emptyFamily' : 'adult';
  } catch {
    return 'adult';
  }
}

const sharedFake = () => (fake ??= createFakeMenuGateway(createFakeMenuState(devPersona()), 150));

export function MenuDependenciesProvider(props: { readonly gateway?: MenuGateway; readonly now?: () => Date; readonly children?: ReactNode }) {
  const outer = useContext(MenuContext);
  const outerClock = useContext(ClockContext);
  const http = useHttpClient('api');
  const useFake = useFlag('dev.fakeAdapters', false);
  const { gateway, now } = props;
  const value = useMemo(() => (!gateway && outer ? outer : (gateway ?? (useFake ? sharedFake() : createHttpMenuGateway(http)))), [gateway, outer, useFake, http]);
  const clock = now ?? (!gateway && outer ? outerClock : useFake ? FAKE_NOW : outerClock);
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
