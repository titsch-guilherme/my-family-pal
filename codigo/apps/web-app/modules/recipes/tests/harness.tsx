// Renders the recipes module as the shell does (StandaloneModuleRoutes) over the fake gateway, with a snackbar host.
import { SnackbarProvider } from '@mfp/ui';
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, vi } from 'vitest';
import { createFakeRecipesGateway, createFakeRecipesState, type FakePersona, type FakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { RecipesDependenciesProvider } from '../src/di/recipes-dependencies.tsx';
import type { RecipesGateway } from '../src/domain/recipes-gateway.ts';
import recipesModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts (the catalog has en-US too).
document.documentElement.lang = 'pt-BR';
afterEach(cleanup);

export interface Harness {
  readonly state: FakeRecipesState;
  readonly calls: { [K in keyof RecipesGateway]: ReturnType<typeof vi.fn> };
  readonly location: () => string;
}

export async function renderRecipes(path: string, options: { readonly persona?: FakePersona; readonly state?: FakeRecipesState; readonly gateway?: Partial<RecipesGateway>; readonly routeState?: unknown } = {}): Promise<Harness> {
  sessionStorage.clear();
  const state = options.state ?? createFakeRecipesState(options.persona);
  const fake = { ...createFakeRecipesGateway(state), ...options.gateway } as RecipesGateway;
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
        <RecipesDependenciesProvider gateway={calls as unknown as RecipesGateway}>
          <MemoryRouter initialEntries={[{ pathname, search, state: options.routeState }]}>
            <Where />
            <Routes>
              <Route path="/foods/*" element={<p>foods</p>} />
              <Route path="*" element={<StandaloneModuleRoutes module={recipesModule} />} />
            </Routes>
          </MemoryRouter>
        </RecipesDependenciesProvider>
      </SnackbarProvider>
    </WebRuntimeProvider>,
  );
  return { state, calls, location: () => current };
}

export const button = (name: string | RegExp) => screen.findByRole('button', { name });
export const click = async (name: string | RegExp) => fireEvent.click(await button(name));
export const type = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
export const cardTitles = () => [...document.querySelectorAll('.mfp-card__title')].map((el) => el.textContent);
/** Text of an element with a space between its text nodes, whitespace collapsed. */
export function words(el: Element): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) parts.push(n.textContent ?? '');
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
export const CURRY = 'receita-frango-ao-curry-com-arroz';
