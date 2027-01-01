// @vitest-environment jsdom
import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { forgetFamilyStorage } from '@mfp/web-runtime/device-storage';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { browserDeviceStore } from '../src/adapters/outbound/browser-device-store.ts';
import { createFakeTasksGateway, createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import { habitMonth, habitNote, type HabitProgress } from '../src/domain/habit.ts';
import { hasEnded, isForgotten, pauseTimer, resumeTimer, shownMs, startTimer, timerText } from '../src/domain/timer.ts';
import { circle, createMemoryDevice, group, mark, openTask, option, options, press, renderTasks, setOnline, setReducedMotion } from './harness.tsx';

const stats = () => [...document.querySelectorAll('.mfp-stat')].map((s) => s.textContent);
const day = (label: string) => screen.findByRole('gridcell', { name: label });
const history = async (query: string, options = {}) => {
  const harness = await renderTasks(`/tasks/${query}`, options);
  await screen.findByRole('grid');
  return harness;
};

describe('RF-TAR-HABITO-001 Ver o mês de uma rotina', () => {
  it('[RF-TAR-HABITO-001] C01 opens from the options of the routine, with the days done marked', async () => {
    const { location } = await renderTasks();
    const sheet = await openTask(await group('Marina'), 'Devocional');
    await within(sheet).findByText('7 seguidas');
    fireEvent.click(option(sheet, 'Histórico'));
    expect(location()).toBe('/tasks/s-devocional/history?member=marina');
    await screen.findByRole('heading', { name: 'Devocional' });
    await screen.findByText('Rotina de Marina · todo dia, de manhã');
    expect(await screen.findByRole('grid', { name: 'Dezembro de 2026' })).toBeTruthy();
    expect((await day('Dia 1, não marcado')).className).toBe('mfp-month-grid__day');
    expect((await day('Dia 2, feito')).className).toContain('--done');
    expect((await day('Dia 8, feito')).getAttribute('aria-current')).toBe('date');
    // Still to come: only the number.
    expect((await day('Dia 9')).className).toContain('--off');
  });

  it('[RF-TAR-HABITO-001] C02 a planned day left blank is empty, with no color of an error nor word of fault', async () => {
    await history('s-devocional/history?member=marina');
    const blank = await day('Dia 1, não marcado');
    expect(blank.className).toBe('mfp-month-grid__day');
    expect(blank.textContent).toBe('1');
    expect(document.querySelector('[role="alert"], [class*="danger"], [class*="error"]')).toBeNull();
    expect(document.body.textContent).not.toMatch(/perd|falh|atras/i);
  });

  it('[RF-TAR-HABITO-001] C03 a day that is not planned does not look left blank', async () => {
    await history('s-ingles/history?member=marina');
    expect((await day('Dia 2')).className).toContain('--off');
    expect(await day('Dia 3, feito')).toBeTruthy();
    await screen.findByText('Rotina de Marina · terça e quinta-feira, à noite');
    await screen.findByText('Só as terças e quintas-feiras contam.');
  });

  it('[RF-TAR-HABITO-001] goes back up to 12 months, and no further', async () => {
    const { location, calls } = await history('s-devocional/history?member=marina');
    expect((screen.getByRole('button', { name: 'Próximo mês' }) as HTMLButtonElement).disabled).toBe(true);
    press('Mês anterior');
    await screen.findByRole('grid', { name: 'Novembro de 2026' });
    expect(location()).toContain('month=2026-11');
    expect(calls.getHabit).toHaveBeenLastCalledWith(expect.objectContaining({ month: '2026-11', memberId: 'marina', today: '2026-12-08' }), expect.anything());
    expect(habitMonth('2025-12', '2026-12-08')).toBe('2025-12');
    for (const out of ['2025-11', '2027-01', 'x', null]) expect(habitMonth(out, '2026-12-08')).toBe('2026-12');
  });

  it('[RF-TAR-HABITO-001] two quick taps go back two months', async () => {
    const { location } = await history('s-devocional/history?member=marina');
    press('Mês anterior');
    press('Mês anterior');
    await screen.findByRole('grid', { name: 'Outubro de 2026' });
    expect(location()).toContain('month=2026-10');
  });

  it('[RF-TAR-HABITO-001] without a connection a month not read yet leaves the one on screen, with its own time', async () => {
    await history('s-devocional/history?member=marina');
    act(() => setOnline(false));
    const before = (await screen.findByText(/Este é o histórico de/)).textContent;
    press('Mês anterior');
    await act(async () => {});
    expect(screen.getByRole('grid', { name: 'Dezembro de 2026' })).toBeTruthy();
    expect(screen.getByText(/Este é o histórico de/).textContent).toBe(before);
  });

  it('[RF-TAR-HABITO-001] a dependent only sees their own', async () => {
    const { calls } = await history('s-dentes/history?member=lia', { which: 'dependent' });
    expect(calls.getHabit).toHaveBeenCalledWith(expect.objectContaining({ memberId: 'theo' }), expect.anything());
    expect(screen.getByText(/^Sua rotina/)).toBeTruthy();
  });

  it('[RF-TAR-HABITO-001] a failure offers to try again', async () => {
    const getHabit = vi.fn().mockRejectedValue(new Error('down'));
    await renderTasks('/tasks/s-devocional/history?member=marina', { gateway: { getHabit } });
    await screen.findByRole('alert');
    press('Tentar de novo');
    await waitFor(() => expect(getHabit).toHaveBeenCalledTimes(2));
  });

  it('[RF-TAR-HABITO-001] picks the one line that helps to read the month', () => {
    const habit: HabitProgress = { title: 'x', icon: null, days: [{ date: '2026-12-08', state: 'planned' }], doneDays: 0, streak: 0, record: 0 };
    const task = { date: '2026-12-01', dayParts: ['morning'], recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 } } as const;
    const kind = (over: object, h: Partial<HabitProgress> = {}, month = '2026-12') => habitNote({ ...habit, ...h }, { ...task, ...over }, month, '2026-12-08').kind;
    expect(kind({}, {}, '2026-11')).toBe('twelveMonths');
    expect(kind({ date: '2026-12-08' })).toBe('startsToday');
    expect(kind({ dayParts: ['morning', 'evening'] })).toBe('twoParts');
    expect(kind({ dayParts: ['morning', 'afternoon'] })).toBe('allParts');
    expect(kind({ recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['TU'] } })).toBe('onlyDays');
    expect(kind({})).toBe('stillToday');
    expect(kind({}, { days: [{ date: '2026-12-08', state: 'done' }] })).toBe('legend');
  });
});

describe('RF-TAR-HABITO-002 Ver a sequência e o recorde', () => {
  it('[RF-TAR-HABITO-002] C01 shows the days in a row, the record and the days of the month', async () => {
    await history('s-devocional/history?member=marina');
    expect(stats()).toEqual(['Sequência7 seguidas', 'Recorde24', 'No mês7 dias']);
  });

  it('[RF-TAR-HABITO-002] C02 today still to do does not end it', async () => {
    await history('s-treinar/history?member=guilherme');
    expect(stats()).toEqual(['Sequência5 seguidas', 'Recorde12', 'No mês6 dias']);
    await screen.findByText('Hoje ainda dá para fazer.');
  });

  it('[RF-TAR-HABITO-002] C04 once it is over nothing says it was lost, and the record stays', async () => {
    const habit: HabitProgress = { title: 'Devocional', icon: null, days: [{ date: '2026-12-06', state: 'done' }, { date: '2026-12-07', state: 'blank' }, { date: '2026-12-08', state: 'planned' }], doneDays: 1, streak: 0, record: 24 };
    await history('s-devocional/history?member=marina', { gateway: { getHabit: async () => habit } });
    expect(stats()).toEqual(['Sequência0', 'Recorde24', 'No mês1 dia']);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.body.textContent).not.toMatch(/perd|acabou|terminou|recome/i);
  });

  it('[RF-TAR-HABITO-002] days that are not planned do not end it', async () => {
    await history('s-ingles/history?member=marina');
    expect(stats()).toEqual(['Sequência2 seguidas', 'Recorde9', 'No mês2 dias']);
  });

  it('[RF-TAR-HABITO-002] counts again after a mark on the board', async () => {
    const state = createFakeTasksState();
    await renderTasks('/tasks', { state });
    mark(await group('Guilherme'), 'Treinar');
    await waitFor(async () => expect(circle(await group('Guilherme'), 'Treinar').getAttribute('aria-checked') ?? String((circle(await group('Guilherme'), 'Treinar') as HTMLInputElement).checked)).toBe('true'));
    const sheet = await openTask(await group('Guilherme'), 'Treinar');
    expect(await within(sheet).findByText('6 seguidas')).toBeTruthy();
  });
});

describe('RF-TAR-HABITO-004 Usar o cronômetro', () => {
  const START = FAKE_NOW().getTime();
  const THEO = '/tasks/s-dentes/timer?task=s-dentes%3A2026-12-08%3Atheo%3Aevening';
  beforeEach(() => void vi.useFakeTimers({ shouldAdvanceTime: true, now: START }));
  afterEach(() => void vi.useRealTimers());

  const time = () => screen.getByRole('timer').querySelector('strong')?.textContent;
  const caption = () => screen.getByRole('timer').querySelector('span')?.textContent;
  const goBy = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  const said = () => screen.getAllByRole('status').map((s) => s.textContent).join('|');
  const ready = async (options = {}) => {
    const harness = await renderTasks(THEO, options);
    await screen.findByRole('button', { name: 'Começar' });
    return harness;
  };

  it('[RF-TAR-HABITO-004] C01 counts down to the end, says so and offers to mark', async () => {
    const { calls, location } = await ready();
    expect(screen.getByText('Theo · 2 min')).toBeTruthy();
    expect([time(), caption()]).toEqual(['2:00', '2 minutos']);
    press('Começar');
    await goBy(50_000);
    expect([time(), caption()]).toEqual(['1:10', 'faltam']);
    await goBy(71_000);
    expect([time(), caption()]).toEqual(['0:00', 'tempo encerrado']);
    expect(said()).toContain('O tempo acabou');
    expect(calls.complete).not.toHaveBeenCalled();
    press('Marcar como feita');
    await waitFor(() => expect(calls.complete).toHaveBeenCalledWith(expect.objectContaining({ occurrenceKey: 's-dentes:2026-12-08:theo:evening', date: '2026-12-08' })));
    expect(calls.complete).toHaveBeenCalledOnce();
    expect(location()).toBe('/tasks');
  });

  it('[RF-TAR-HABITO-004] C02 goes on from where it was paused', async () => {
    await ready();
    press('Começar');
    await goBy(50_000);
    press('Pausar');
    await goBy(30_000);
    expect([time(), caption()]).toEqual(['1:10', 'em pausa']);
    press('Retomar');
    expect(time()).toBe('1:10');
    await goBy(10_000);
    expect(time()).toBe('1:00');
    press('Parar');
    expect([time(), caption()]).toEqual(['2:00', '2 minutos']);
  });

  it('[RF-TAR-HABITO-004] C03 is right after the page sleeps or is loaded again', async () => {
    const device = createMemoryDevice();
    device.setTimer({ seriesId: 's-dentes', occurrenceKey: 's-dentes:2026-12-08:theo:evening', title: 'Escovar os dentes', durationMs: 120_000, countedMs: 20_000, runningSince: START - 30_000 });
    await renderTasks(THEO, { device });
    await screen.findByText('Theo · 2 min');
    expect(time()).toBe('1:10');
    vi.setSystemTime(Date.now() + 30_000);
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(time()).toBe('0:40');
  });

  it('[RF-TAR-HABITO-004] C04 marking the task on the board stops the timer', async () => {
    const device = createMemoryDevice();
    await ready({ device });
    press('Começar');
    expect(device.timer()).not.toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    mark(await group('Theo'), 'Escovar os dentes');
    await waitFor(() => expect(device.timer()).toBeNull());
  });

  it('[RF-TAR-HABITO-004] C04 without a connection it explains, and the timer goes on', async () => {
    const { calls, location } = await ready();
    press('Começar');
    act(() => setOnline(false));
    press('Marcar como feita');
    await screen.findByText('Para marcar tarefas, é preciso estar online.');
    expect(calls.complete).not.toHaveBeenCalled();
    expect(location()).toContain('/timer');
    expect(caption()).toBe('faltam');
  });

  it('[RF-TAR-HABITO-004] C05 closing the notice of the end leaves the task to do', async () => {
    const device = createMemoryDevice();
    const { calls } = await ready({ device });
    press('Começar');
    await goBy(121_000);
    press('Agora não');
    expect(circle(await group('Theo'), 'Escovar os dentes').getAttribute('aria-label') ?? '').toContain('Marcar');
    expect(calls.complete).not.toHaveBeenCalled();
    expect(device.timer()).toBeNull();
  });

  it('[RF-TAR-HABITO-004] C06 with less motion there are only numbers, and the start, the last minute and the end are said', async () => {
    setReducedMotion(true);
    await ready();
    expect(screen.getByRole('timer').querySelector('svg')).toBeNull();
    press('Começar');
    expect(said()).toContain('Cronômetro contando');
    await goBy(61_000);
    expect(said()).toContain('Falta 1 minuto');
    await goBy(60_000);
    expect(said()).toContain('O tempo acabou');
  });

  it('[RF-TAR-HABITO-004] on another screen of the tasks, the end is told once and opens the timer', async () => {
    const { location } = await ready();
    press('Começar');
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await group('Theo');
    await goBy(121_000);
    await screen.findByText('Escovar os dentes: tempo encerrado');
    press('Abrir cronômetro');
    expect(location()).toContain('/tasks/s-dentes/timer');
  });

  it('[RF-TAR-HABITO-004] C01 on a screen of another module the end is told too, once, and opens the timer (TAR-P-34)', async () => {
    const { location, go } = await ready();
    press('Começar');
    go('/foods');
    await screen.findByText('Outra tela');
    await goBy(119_000);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
    await goBy(2_000);
    expect(screen.getAllByText('Escovar os dentes: tempo encerrado')).toHaveLength(1);
    press('Abrir cronômetro');
    expect(location()).toContain('/tasks/s-dentes/timer');
    await screen.findByText('tempo encerrado');
    go('/foods');
    await goBy(10_000);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
  });

  it('[RF-TAR-HABITO-004] paused or stopped in the tasks, no other screen tells an end', async () => {
    const { go } = await ready();
    press('Começar');
    press('Pausar');
    go('/foods');
    await goBy(200_000);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
  });

  it('[RF-TAR-HABITO-004] C01 the end is told once, also when the module is opened again', async () => {
    const device = createMemoryDevice();
    device.setTimer({ seriesId: 's-dentes', occurrenceKey: 's-dentes:2026-12-08:theo:evening', title: 'Escovar os dentes', durationMs: 120_000, countedMs: 0, runningSince: START - 600_000 });
    await renderTasks('/tasks', { device });
    await screen.findByText('Escovar os dentes: tempo encerrado');
    cleanup();
    await renderTasks('/tasks', { device });
    await group('Theo');
    await goBy(500);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
    expect(device.timer()).not.toBeNull();
  });

  // What the shell does as the person signs out: the screens go, and what the browser kept of the family is erased.
  const signOut = () => {
    cleanup();
    forgetFamilyStorage();
  };

  it('[RF-TAR-HABITO-004] C07 signing out stops the timer: whoever comes next is told nothing, even without a page load', async () => {
    await ready({ device: browserDeviceStore });
    press('Começar');
    expect(browserDeviceStore.timer()?.title).toBe('Escovar os dentes');
    signOut();
    expect(browserDeviceStore.timer()).toBeNull();
    const { calls } = await renderTasks('/tasks', { device: browserDeviceStore });
    await group('Theo');
    await goBy(121_000);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
    expect(calls.complete).not.toHaveBeenCalled();
  });

  it('[RF-TAR-HABITO-004] leaving the family, with the page still open, stops the timer: its end is not told and it is not kept again', async () => {
    const { go } = await ready({ device: browserDeviceStore });
    press('Começar');
    await goBy(10_000);
    go('/foods');
    // What "Criar sua família" and the acceptance of another family's invite do, without signing out.
    act(() => forgetFamilyStorage());
    await goBy(200_000);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
    expect(browserDeviceStore.timer()).toBeNull();
    expect(localStorage.getItem('mfp.tasks.timer')).toBeNull();
  });

  it('[RF-TAR-HABITO-004] the end waits for the page to be in sight to be told', async () => {
    const device = createMemoryDevice();
    const timer = { seriesId: 's-dentes', occurrenceKey: 's-dentes:2026-12-08:theo:evening', title: 'Escovar os dentes', durationMs: 120_000, countedMs: 0, runningSince: START };
    device.setTimer(timer);
    await renderTasks('/tasks', { device: { ...device, timer: () => { const now = device.timer(); return now && { ...now }; } } });
    await group('Theo');
    const sight = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await goBy(121_000);
    expect(screen.queryByText('Escovar os dentes: tempo encerrado')).toBeNull();
    sight.mockRestore();
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    await screen.findByText('Escovar os dentes: tempo encerrado');
  });

  it('[RF-TAR-HABITO-004] opens for a task that was marked and unmarked, whatever was read before', async () => {
    const { location } = await renderTasks();
    mark(await group('Theo'), 'Escovar os dentes');
    await goBy(500);
    const sheet = await openTask(await group('Theo'), 'Escovar os dentes');
    await goBy(500);
    fireEvent.click(option(sheet, 'Desmarcar'));
    await goBy(500);
    fireEvent.click(within(await group('Theo')).getAllByRole('link', { name: 'Cronômetro de Escovar os dentes' }).at(-1)!);
    await goBy(500);
    expect(location()).toContain('/timer');
    await screen.findByRole('button', { name: 'Começar' });
  });

  it('[RF-TAR-HABITO-004] C04 done on another device, the timer stops too', async () => {
    const device = createMemoryDevice();
    device.setTimer({ seriesId: 's-dentes', occurrenceKey: 's-dentes:2026-12-08:theo:evening', title: 'Escovar os dentes', durationMs: 120_000, countedMs: 0, runningSince: START });
    const real = createFakeTasksGateway(createFakeTasksState(), FAKE_NOW);
    const { location } = await renderTasks(THEO, { device, gateway: { getTask: async (input, call) => { const task = await real.getTask(input, call); return { ...task, occurrence: task.occurrence && { ...task.occurrence, state: 'done' } }; } } });
    await waitFor(() => expect(location()).toBe('/tasks'));
    expect(device.timer()).toBeNull();
  });

  it('[RF-TAR-HABITO-004] C03 one that goes past midnight goes on, and marks the day it is of', async () => {
    const device = createMemoryDevice();
    let now = new Date(2026, 11, 8, 23, 59);
    const state = createFakeTasksState();
    const real = createFakeTasksGateway(state, () => now);
    const { location, calls } = await renderTasks(THEO, {
      device,
      state,
      now: () => now,
      // As the service answers for a routine of a day that is over.
      gateway: { getTask: async (input, call) => { const task = await real.getTask({ ...input, today: '2026-12-08' }, call); return input.today === '2026-12-09' && task.occurrence ? { ...task, occurrence: { ...task.occurrence, state: 'blank' } } : task; } },
    });
    await screen.findByRole('button', { name: 'Começar' });
    press('Começar');
    now = new Date(2026, 11, 9, 0, 0, 30);
    await goBy(61_000);
    expect(location()).toContain('/timer');
    expect(time()).toBe('0:59');
    press('Marcar como feita');
    await waitFor(() => expect(calls.complete).toHaveBeenCalledWith(expect.objectContaining({ occurrenceKey: 's-dentes:2026-12-08:theo:evening', date: '2026-12-08', today: '2026-12-09' })));
    expect(location()).toBe('/tasks?date=2026-12-08');
    await waitFor(() => expect(device.timer()).toBeNull());
  });

  it('[RF-TAR-HABITO-003] C02 a task without a duration counts forward as soon as it opens', async () => {
    const device = createMemoryDevice();
    const { location } = await renderTasks('/tasks', { device });
    const sheet = await openTask(await group('Guilherme'), 'Levar o lixo');
    fireEvent.click(option(sheet, 'Abrir cronômetro'));
    await waitFor(() => expect(caption()).toBe('contando'));
    await goBy(205_000);
    expect(time()).toBe('3:25');
    press('Parar');
    expect(location()).toBe('/tasks');
    await goBy(500);
    expect(device.timer()).toBeNull();
  });

  it('[RF-TAR-HABITO-003] C01 a task with a duration has its timer on the row and in the options', async () => {
    await renderTasks();
    const guilherme = await group('Guilherme');
    expect(within(guilherme).getByRole('link', { name: 'Cronômetro de Treinar' }).getAttribute('href')).toContain('/tasks/s-treinar/timer?task=');
    expect(options(await openTask(guilherme, 'Treinar')).slice(0, 3)).toEqual(['Marcar como feita', 'Iniciar cronômetro', 'Histórico']);
  });

  it('[RF-TAR-HABITO-004] keeps the count over pauses, and throws a forgotten one away', () => {
    const task = { seriesId: 's', occurrenceKey: 'k', title: 'x', durationMs: 60_000 };
    const paused = pauseTimer(startTimer(task, 0), 10_000);
    expect(shownMs(paused, 99_000)).toBe(50_000);
    const again = resumeTimer(paused, 100_000);
    expect(shownMs(again, 105_000)).toBe(45_000);
    expect(hasEnded(again, 150_000)).toBe(true);
    expect(isForgotten(again, 100_000 + 25 * 3_600_000)).toBe(true);
    expect([timerText(69_001, true), timerText(69_999, false)]).toEqual(['1:10', '1:09']);
  });
});

it('the fake reads a task without an occurrence', async () => {
  await expect(createFakeTasksGateway().getTask({ familyId: 'f', seriesId: 's-devocional', today: '2026-12-08' })).resolves.toMatchObject({ title: 'Devocional', occurrence: null });
});
