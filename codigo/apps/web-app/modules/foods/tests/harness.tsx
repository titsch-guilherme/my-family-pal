// Renders the foods module as the shell does (StandaloneModuleRoutes) over the fake gateway, with a snackbar host.
import { SnackbarProvider } from '@mfp/ui';
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import type { QueryClient } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { vi } from 'vitest';
import { createFakeFoodsGateway, createFakeFoodsState, type FakeFood, type FakeFoodsState, type FakePersona } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { forgetFoodDraft } from '../src/adapters/inbound/ui/food-draft.ts';
import { FoodsDependenciesProvider } from '../src/di/foods-dependencies.tsx';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import type { FoodsGateway } from '../src/domain/foods-gateway.ts';
import foodsModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts (the catalog has en-US too).
document.documentElement.lang = 'pt-BR';

export interface Harness {
  readonly state: FakeFoodsState;
  readonly gateway: FoodsGateway;
  /** Spies of every gateway method, to check what was sent. */
  readonly calls: { [K in keyof FoodsGateway]: ReturnType<typeof vi.fn> };
  /** The runtime's query client, as the family module sees it. */
  readonly client: QueryClient;
}

/** Stands for the menu, the module the search of foods goes back to: its address and what came in the navigation state. */
function MenuProbe() {
  const { pathname, search, state } = useLocation();
  return <output data-testid="menu" data-address={`${pathname}${search}`} data-state={JSON.stringify(state)} />;
}

export async function renderFoods(path: string, options: { readonly persona?: FakePersona; readonly state?: FakeFoodsState; readonly gateway?: Partial<FoodsGateway>; readonly now?: () => Date; readonly staleTime?: number; /** What was left in a form of this page. */ readonly keepDrafts?: boolean } = {}): Promise<Harness> {
  if (!options.keepDrafts) forgetFoodDraft();
  const state = options.state ?? createFakeFoodsState(options.persona);
  const fake = { ...createFakeFoodsGateway(state), ...options.gateway } as FoodsGateway;
  const calls = Object.fromEntries(Object.entries(fake).map(([k, fn]) => [k, vi.fn(fn as (...a: unknown[]) => unknown)])) as Harness['calls'];
  const gateway = calls as unknown as FoodsGateway;
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false, ...(options.staleTime !== undefined ? { staleTime: options.staleTime } : {}) } });
  await runtime.session.initialize();
  render(
    <WebRuntimeProvider runtime={runtime}>
      <SnackbarProvider>
        <FoodsDependenciesProvider gateway={gateway} now={options.now ?? FAKE_NOW}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/menu/*" element={<MenuProbe />} />
              <Route path="*" element={<StandaloneModuleRoutes module={foodsModule} />} />
            </Routes>
          </MemoryRouter>
        </FoodsDependenciesProvider>
      </SnackbarProvider>
    </WebRuntimeProvider>,
  );
  return { state, gateway, calls, client: runtime.queryClient };
}

export const family = (state: FakeFoodsState, name: string) => state.family.find((f) => f.name === name);
export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const heading = (name: string | RegExp) => screen.findByRole('heading', { name });
export const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
/** The form or sub-screen finished loading (its dock button is there). */
export const formReady = () => screen.findByRole('button', { name: /^(Salvar|Adicionar medida)$/ });
export const click = async (name: string | RegExp) => fireEvent.click(await button(name));
/** Names of the food items in a group ("Da família (3)" or "Catálogo base"), in order. */
export const groupItems = (label: string | RegExp) => {
  const group = screen.getByText(label);
  const list = group.nextElementSibling as HTMLElement;
  return within(list)
    .getAllByText((_c, el) => el?.classList.contains('mfp-food-item__name') ?? false)
    .map((el) => el.textContent);
};
export const allFoodNames = () => [...document.querySelectorAll('.mfp-food-item__name')].map((el) => el.textContent);

/** A family food for scenarios that need one beyond the example data. */
export const extraFood = (overrides: Partial<FakeFood> & Pick<FakeFood, 'foodId' | 'name'>): FakeFood => ({
  brand: null,
  barcode: null,
  state: 'solid',
  category: null,
  per100: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  nutrientsPer100: {},
  measures: [],
  allergens: [],
  notForDiets: [],
  verified: false,
  createdBy: 'marina',
  createdAt: '2026-12-01T12:00:00.000Z',
  fromBaseFoodId: null,
  ...overrides,
});

/** Meal card of the diary by its name ("Café da manhã"). */
export const meal = async (name: string) => (await screen.findByRole('article', { name })) as HTMLElement;
/** Texts of the day summary (EnergySummary), whitespace collapsed. */
export const summaryText = async () => words(await screen.findByRole('region', { name: 'Resumo do dia' }));
/** Text of an element with a space between its text nodes (as a reader hears it), whitespace collapsed. */
export function words(el: Element): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) parts.push(n.textContent ?? '');
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
