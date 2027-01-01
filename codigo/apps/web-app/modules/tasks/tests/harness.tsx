// Renders the tasks module as the shell does (StandaloneModuleRoutes) over the fake gateway, with the example data's
// clock (Tuesday 8 December 2026, 9:40) and a device store of its own.
import { parseRuntimeConfig } from '@mfp/web-config';
import { StandaloneModuleRoutes } from '@mfp/web-navigation/react';
import { createWebRuntime } from '@mfp/web-runtime';
import { WebRuntimeProvider } from '@mfp/web-runtime/react';
import { SnackbarProvider } from '@mfp/ui';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate, type NavigateFunction } from 'react-router';
import { afterEach, vi } from 'vitest';
import { createFakeTasksGateway, createFakeTasksState, type FakeCase, type FakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import { TasksDependenciesProvider } from '../src/di/tasks-dependencies.tsx';
import type { BoardDay, DayPart, Occurrence } from '../src/domain/board.ts';
import { NO_FILTER } from '../src/domain/filter.ts';
import type { TaskTimer } from '../src/domain/timer.ts';
import type { DeviceStore } from '../src/domain/device-store.ts';
import type { TasksGateway } from '../src/domain/tasks-gateway.ts';
import tasksModule from '../src/module.tsx';

// These scenarios are written against the pt-BR texts (the catalog has en-US too).
document.documentElement.lang = 'pt-BR';
afterEach(() => {
  // Before the cleanup: TanStack Query only hears `online` while something is mounted.
  setOnline(true);
  cleanup();
  setViewport(1280);
  setReducedMotion(false);
});

let width = 1280;
let reduced = false;
export const setViewport = (px: number) => {
  width = px;
  window.innerWidth = px;
};
export const setReducedMotion = (on: boolean) => {
  reduced = on;
};
window.innerWidth = width;
window.matchMedia = ((media: string) => {
  const min = /min-width:\s*(\d+)px/.exec(media);
  return {
    get matches() {
      return media.includes('prefers-reduced-motion') ? reduced : min ? width >= Number(min[1]) : false;
    },
    media,
    addEventListener() {},
    removeEventListener() {},
  };
}) as unknown as typeof window.matchMedia;

export const setOnline = (online: boolean) => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  window.dispatchEvent(new Event(online ? 'online' : 'offline'));
};

export const createMemoryDevice = (): DeviceStore => {
  const hidden = new Map<string, ReadonlyArray<DayPart>>();
  const celebrated = new Map<string, string>();
  let filter = NO_FILTER;
  let timer: TaskTimer | null = null;
  return {
    hiddenParts: (id) => hidden.get(id) ?? [],
    hideParts: (id, parts) => void hidden.set(id, parts),
    filter: () => filter,
    setFilter: (next) => void (filter = next),
    celebrated: (id) => celebrated.get(id) ?? null,
    celebrate: (id, date) => void celebrated.set(id, date),
    timer: () => timer,
    setTimer: (next) => void (timer = next),
    onForgotten: () => () => undefined,
  };
};

export interface Harness {
  readonly state: FakeTasksState;
  readonly calls: { [K in keyof TasksGateway]: ReturnType<typeof vi.fn> };
  readonly location: () => string;
  /** Opens an address as the navigation of the app does: outside the tasks, a screen of another module. */
  readonly go: (path: string) => void;
  readonly queryClient: ReturnType<typeof createWebRuntime>['queryClient'];
}

export interface HarnessOptions {
  readonly which?: FakeCase;
  readonly state?: FakeTasksState;
  readonly gateway?: Partial<TasksGateway>;
  readonly now?: () => Date;
  readonly device?: DeviceStore;
}

export async function renderTasks(path = '/tasks', options: HarnessOptions = {}): Promise<Harness> {
  const state = options.state ?? createFakeTasksState(options.which);
  const now = options.now ?? FAKE_NOW;
  const fake = { ...createFakeTasksGateway(state, now), ...options.gateway };
  const calls = Object.fromEntries(Object.entries(fake).map(([k, fn]) => [k, vi.fn(fn as (...a: unknown[]) => unknown)])) as Harness['calls'];
  const config = parseRuntimeConfig({ environment: 'local', auth: { mode: 'dev' }, flags: {} });
  const runtime = createWebRuntime(config, { app: 'web-app', origin: 'http://localhost', fetch: async () => Response.json({}) });
  runtime.queryClient.setDefaultOptions({ queries: { retry: false } });
  await runtime.session.initialize();
  let current = path;
  let navigate: NavigateFunction | undefined;
  function App() {
    const l = useLocation();
    navigate = useNavigate();
    current = `${l.pathname}${l.search}`;
    return /^\/tasks(\/|$)/.test(l.pathname) ? <StandaloneModuleRoutes module={tasksModule} /> : <p>Outra tela</p>;
  }
  render(
    <WebRuntimeProvider runtime={runtime}>
      <SnackbarProvider>
        <TasksDependenciesProvider gateway={calls as unknown as TasksGateway} now={now} device={options.device ?? createMemoryDevice()}>
          <MemoryRouter initialEntries={[path]}>
            {/* As the shell does while there is a session (ModuleSessionEffects). */}
            {tasksModule.sessionEffects}
            <App />
          </MemoryRouter>
        </TasksDependenciesProvider>
      </SnackbarProvider>
    </WebRuntimeProvider>,
  );
  return { state, calls, location: () => current, go: (to) => act(() => void navigate?.(to)), queryClient: runtime.queryClient };
}

export const group = (name: string) => screen.findByRole('region', { name: `Tarefas de ${name}` });
export const count = (region: HTMLElement) => region.querySelector('.tk-group__count')?.textContent;
export const titles = (region: HTMLElement) => [...region.querySelectorAll('.mfp-task-item__title')].map((e) => e.textContent);
export const headings = (region: HTMLElement) => [...region.querySelectorAll('.tk-part')].map((e) => e.textContent);
/** The circle of a task, by its title; the last one when the title repeats (the evening one). */
export const circle = (region: HTMLElement, title: string) => within(region).getAllByRole('checkbox', { name: new RegExp(`(Marcar|Desmarcar) ${title}`) }).at(-1)!;
export const mark = (region: HTMLElement, title: string) => fireEvent.click(circle(region, title));
/** Opens the options of a task by its title. */
export const openTask = async (region: HTMLElement, title: string) => {
  fireEvent.click(within(region).getAllByText(title)[0]!);
  return screen.findByRole('dialog', { name: title });
};
export const options = (sheet: HTMLElement) => [...sheet.querySelectorAll('.mfp-list-item__title')].map((e) => e.textContent);
export const option = (sheet: HTMLElement, title: string) => within(sheet).getByText(title, { selector: '.mfp-list-item__title' }).closest('button')!;

const byLabel = (label: string) => screen.getByLabelText(new RegExp(`^${label}`)) as HTMLInputElement;
export const type = (label: string, value: string) => fireEvent.change(byLabel(label), { target: { value } });
export const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
export const tick = (name: RegExp) => fireEvent.click(screen.getByRole('checkbox', { name }));
export const isPressed = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-pressed') === 'true';
/** Opens the calendar of a date field and picks a day of a month at most a year away. */
export const pickDate = (label: string, day: string) => {
  fireEvent.click(byLabel(label));
  for (let i = 0; i < 12 && !document.querySelector(`[data-date="${day}"]`); i++) press('Próximo mês');
  fireEvent.click(document.querySelector(`[data-date="${day}"]`)!);
};
/** The two routes of the form, once it is filled in. */
export const renderNew = async (kind: 'routine' | 'chore', options?: HarnessOptions) => {
  const harness = await renderTasks(`/tasks/new?type=${kind}`, options);
  await screen.findByRole('heading', { name: kind === 'routine' ? 'Nova rotina' : 'Nova tarefa doméstica' });
  await screen.findByLabelText(/^Título|^Nome/);
  return harness;
};
export const dialog = (name: string | RegExp) => screen.findByRole('alertdialog', { name });

/** An occurrence of a chore as the service answers it, when the example data has none like it. */
export const chore = (seriesId: string, title: string, memberId: string, date: string, over: Partial<Occurrence> = {}): Occurrence => ({
  occurrenceKey: `${seriesId}:${date}:${memberId}`,
  seriesId,
  type: 'chore',
  title,
  icon: null,
  state: 'todo',
  date,
  originalDate: date,
  time: null,
  dayPart: null,
  memberId,
  open: false,
  recurring: true,
  stars: 0,
  durationMinutes: null,
  completion: null,
  canChange: true,
  ...over,
});
/** The same day with more occurrences, each in the group of its member. */
export const withMore = (day: BoardDay, more: ReadonlyArray<Occurrence>): BoardDay => ({
  ...day,
  members: day.members.map((m) => {
    const occurrences = [...m.occurrences, ...more.filter((o) => o.memberId === m.memberId)];
    return { ...m, occurrences, progress: { done: occurrences.filter((o) => o.state === 'done').length, total: occurrences.length } };
  }),
});
/** The example data with more occurrences on some days. */
export const stateWith = (days: Readonly<Record<string, ReadonlyArray<Occurrence>>>): FakeTasksState => {
  const state = createFakeTasksState();
  state.edits.push((day) => withMore(day, days[day.date] ?? []));
  return state;
};
/** The item of a task in a group, by its title. */
export const item = (region: HTMLElement, title: string) => within(region).getByText(title, { selector: '.mfp-task-item__title' }).closest('li')!;
