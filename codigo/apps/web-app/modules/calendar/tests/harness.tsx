// Renders the calendar module as the shell does (StandaloneModuleRoutes) over the fake gateway, with the example data's
// clock (Tuesday 8 December 2026, 9:40) and a device store of its own.
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { SnackbarProvider } from '@mfp/ui';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, vi } from 'vitest';
import { createFakeCalendarGateway, createFakeCalendarState, type FakeCase, type FakeCalendarState } from '../src/adapters/outbound/fake-calendar-gateway.ts';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import { CalendarDependenciesProvider } from '../src/di/calendar-dependencies.tsx';
import type { View } from '../src/domain/calendar.ts';
import { EVERYTHING } from '../src/domain/filter.ts';
import type { DeviceStore } from '../src/domain/device-store.ts';
import type { CalendarGateway } from '../src/domain/calendar-gateway.ts';
import calendarModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts (the catalog has en-US too).
document.documentElement.lang = 'pt-BR';
afterEach(() => {
  // Before the cleanup: TanStack Query only hears `online` while something is mounted.
  setOnline(true);
  cleanup();
  setViewport(1280);
});

let width = 1280;
export const setViewport = (px: number) => {
  width = px;
  window.innerWidth = px;
};
window.innerWidth = width;
window.matchMedia = ((media: string) => {
  const min = /min-width:\s*(\d+)px/.exec(media);
  return {
    get matches() {
      return min ? width >= Number(min[1]) : false;
    },
    media,
    addEventListener() {},
    removeEventListener() {},
  };
}) as unknown as typeof window.matchMedia;

export const setOnline = (online: boolean) => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  act(() => void window.dispatchEvent(new Event(online ? 'online' : 'offline')));
};

export const createMemoryDevice = (): DeviceStore => {
  let filter = EVERYTHING;
  let view: View | null = null;
  let connection: string | null = null;
  return {
    view: () => view,
    setView: (next) => void (view = next),
    filter: () => filter,
    setFilter: (next) => void (filter = next),
    reconnecting: () => connection,
    setReconnecting: (next) => void (connection = next),
  };
};

export interface Harness {
  readonly state: FakeCalendarState;
  readonly calls: { [K in keyof CalendarGateway]: ReturnType<typeof vi.fn> };
  readonly location: () => string;
  /** Every address since the start: another module's leads back here, because only this one is mounted. */
  readonly visited: ReadonlyArray<string>;
}

export interface HarnessOptions {
  readonly which?: FakeCase;
  readonly state?: FakeCalendarState;
  readonly gateway?: Partial<CalendarGateway>;
  readonly now?: () => Date;
  readonly device?: DeviceStore;
  readonly leaveTo?: (url: string) => void;
}

export async function renderCalendar(path = '/calendar', options: HarnessOptions = {}): Promise<Harness> {
  const state = options.state ?? createFakeCalendarState(options.which);
  const now = options.now ?? FAKE_NOW;
  const fake = { ...createFakeCalendarGateway(state, now), ...options.gateway };
  const calls = Object.fromEntries(Object.entries(fake).map(([k, fn]) => [k, vi.fn(fn as (...a: unknown[]) => unknown)])) as Harness['calls'];
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  await runtime.session.initialize();
  let current = path;
  const visited: string[] = [];
  function Where() {
    const l = useLocation();
    current = `${l.pathname}${l.search}`;
    visited.push(current);
    return null;
  }
  render(
    <WebRuntimeProvider runtime={runtime}>
      <SnackbarProvider>
        <CalendarDependenciesProvider gateway={calls as unknown as CalendarGateway} now={now} device={options.device ?? createMemoryDevice()} leaveTo={options.leaveTo ?? (() => {})}>
          <MemoryRouter initialEntries={[path]}>
            <Where />
            <StandaloneModuleRoutes module={calendarModule} />
          </MemoryRouter>
        </CalendarDependenciesProvider>
      </SnackbarProvider>
    </WebRuntimeProvider>,
  );
  return { state, calls, location: () => current, visited };
}

/** A day of the week or of the agenda, or the one chosen in the month. */
export const day = (name: RegExp) => screen.findByRole('region', { name });
export const titles = (region: HTMLElement) => [...region.querySelectorAll('.mfp-event-item__title')].map((e) => e.textContent);
export const line = (region: HTMLElement, title: string) => within(region).getAllByText(title)[0]!.closest('a')!;
export const cell = (name: RegExp) => screen.findByRole('gridcell', { name });
const byLabel = (label: string) => screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement;
export const type = (label: string, value: string) => fireEvent.change(byLabel(label), { target: { value } });
export const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
export const tick = (name: string | RegExp) => fireEvent.click(screen.getByRole('checkbox', { name }));
/** Opens the calendar of a date field and picks a day of a month at most a year away. */
export const pickDate = (label: string, date: string) => {
  fireEvent.click(byLabel(label));
  for (let i = 0; i < 12 && !document.querySelector(`[data-date="${date}"]`); i++) press('Próximo mês');
  fireEvent.click(document.querySelector(`[data-date="${date}"]`)!);
};
export const renderNew = async (path = '/calendar/new', options?: HarnessOptions) => {
  const harness = await renderCalendar(path, options);
  await screen.findByLabelText(/^Título/);
  return harness;
};
export const sheet = (name: string | RegExp) => screen.findByRole('dialog', { name });
export const dialog = (name: string | RegExp) => screen.findByRole('alertdialog', { name });
