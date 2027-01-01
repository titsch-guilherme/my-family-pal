// Renders the menu module as the shell does (StandaloneModuleRoutes) over the fake gateway, with a snackbar host and
// the example data's clock (Saturday 12 December 2026, 16:10).
import { SnackbarProvider } from '@mfp/ui';
import type { QueryClient } from '@tanstack/react-query';
import { parseRuntimeConfig } from '@mfp/web-config';
import { withPickedFoods, type PickedFood } from '@mfp/web-navigation';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router';
import { afterEach, vi } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState, FAKE_MENU_RECIPES, FAKE_PLAN_RECIPES, FAKE_PLATE_FOODS, type FakeMenuState, type FakePersona } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { MenuDependenciesProvider } from '../src/di/menu-dependencies.tsx';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import type { MenuGateway } from '../src/domain/menu-gateway.ts';
import menuModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts (the catalog has en-US too).
document.documentElement.lang = 'pt-BR';
afterEach(cleanup);

export interface Harness {
  readonly state: FakeMenuState;
  readonly calls: { [K in keyof MenuGateway]: ReturnType<typeof vi.fn> };
  readonly location: () => string;
  /** The runtime's query client, as the family module sees it. */
  readonly client: QueryClient;
}

/** The search of the diary, which is of the foods module: here it only hands over what a test picked. */
let search: { readonly params: URLSearchParams; readonly close: (foods?: ReadonlyArray<PickedFood>) => void } | undefined;
function Search() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  search = {
    params,
    close: (foods) => void navigate(params.get('returnTo')!, { replace: true, state: foods ? withPickedFoods({ date: params.get('date')!, meal: params.get('meal')!, foods }) : null }),
  };
  return <h1>search</h1>;
}
/** What the search was opened with. */
export const searchedFor = async () => {
  await screen.findByRole('heading', { name: 'search' });
  return Object.fromEntries(search!.params);
};
/** A dish as the search hands it over, by name: one serving, or the food's default quantity. */
export const pickOf = (name: string, quantity?: number): PickedFood => {
  const dish = [...FAKE_PLATE_FOODS, ...FAKE_MENU_RECIPES, ...FAKE_PLAN_RECIPES].find((d) => d.name === name)!;
  return { itemKind: dish.serving ? 'food' : 'recipe', itemId: dish.recipeId, name, quantity: quantity ?? dish.serving?.quantity ?? 1, ...(dish.serving ? { measureId: dish.serving.measureId } : {}) };
};
/** Picks these in the search, which is open. */
export const pickInSearch = async (...picks: ReadonlyArray<string | PickedFood>) => {
  await searchedFor();
  act(() => search!.close(picks.map((p) => (typeof p === 'string' ? pickOf(p) : p))));
};
/** Leaves the search without picking anything. */
export const leaveSearch = async () => {
  await searchedFor();
  act(() => search!.close());
};

export async function renderMenu(path: string, options: { readonly persona?: FakePersona; readonly state?: FakeMenuState; readonly gateway?: Partial<MenuGateway>; readonly now?: () => Date; readonly routeState?: unknown } = {}): Promise<Harness> {
  sessionStorage.clear();
  const state = options.state ?? createFakeMenuState(options.persona);
  const fake = { ...createFakeMenuGateway(state), ...options.gateway } as MenuGateway;
  const calls = Object.fromEntries(Object.entries(fake).map(([k, fn]) => [k, vi.fn(fn as (...a: unknown[]) => unknown)])) as Harness['calls'];
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  await runtime.session.initialize();
  const { pathname, search } = new URL(path, 'http://localhost');
  let current = path;
  function Where() {
    const l = useLocation();
    current = `${l.pathname}${l.search}`;
    return null;
  }
  render(
    <WebRuntimeProvider runtime={runtime}>
      <SnackbarProvider>
        <MenuDependenciesProvider gateway={calls as unknown as MenuGateway} now={options.now ?? FAKE_NOW}>
          <MemoryRouter initialEntries={[{ pathname, search, state: options.routeState }]}>
            <Where />
            <Routes>
              <Route path="/recipes/*" element={<p>recipes</p>} />
              <Route path="/foods/for-menu" element={<Search />} />
              <Route path="/diary/*" element={<p>diary</p>} />
              <Route path="*" element={<StandaloneModuleRoutes module={menuModule} />} />
            </Routes>
          </MemoryRouter>
        </MenuDependenciesProvider>
      </SnackbarProvider>
    </WebRuntimeProvider>,
  );
  return { state, calls, location: () => current, client: runtime.queryClient };
}

export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const click = async (name: string | RegExp) => fireEvent.click(await button(name));
/** Recipe names of the meal cards on screen, in order. */
export const mealNames = () => [...document.querySelectorAll('.mfp-meal-card__name')].map((el) => el.textContent);
export const mealTimes = () => [...document.querySelectorAll('.mfp-meal-card__time')].map((el) => el.textContent);
/** Text of an element with a space between its text nodes, whitespace collapsed. */
export function words(el: Element): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) parts.push(n.textContent ?? '');
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
export const WEEK = '2026-12-07';
export const NEXT_WEEK = '2026-12-14';
