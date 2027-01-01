// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { REFRESH_EVERY_MS } from '../src/adapters/inbound/ui/use-board.ts';
import { createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { marked, withOccurrence } from '../src/domain/board.ts';
import { circle, count, createMemoryDevice, group, headings, mark, renderTasks, setViewport, titles } from './harness.tsx';

afterEach(() => vi.useRealTimers());

describe('RF-TAR-QUADRO-001 Ver o dia de cada membro', () => {
  it('[RF-TAR-QUADRO-001] C01 the open tasks first, then one group per member, each in the order of the day', async () => {
    await renderTasks();
    const guilherme = await group('Guilherme');
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual(['Tarefas livres', 'Tarefas de Guilherme', 'Tarefas de Marina', 'Tarefas de Theo', 'Tarefas de Lia']);
    expect(within(guilherme).getByRole('heading', { level: 2 }).textContent).toBe('Guilherme (você)');
    expect(count(guilherme)).toBe('1 de 6');
    expect(headings(guilherme)).toEqual(['Pendentes', 'Hoje', 'Sem data', 'Manhã', 'Noite']);
    expect(titles(guilherme)).toEqual(['Levar o carro à revisão', 'Levar o lixo', 'Consertar a porta', 'Café', 'Treinar', 'Fio dental']);
    expect(within(guilherme).getByText('Desde seg., 7 de dez.')).toBeTruthy();
    expect(within(guilherme).getByText('45 min')).toBeTruthy();
  });

  it('[RF-TAR-QUADRO-001] "Mais opções" leads to the reminders, which know they were opened from the board', async () => {
    await renderTasks();
    await group('Guilherme');
    fireEvent.click(screen.getByRole('button', { name: 'Mais opções' }));
    const menu = within(await screen.findByRole('dialog', { name: 'Mais opções' }));
    expect(menu.getAllByRole('link').map((l) => l.querySelector('.mfp-list-item__title')?.textContent)).toEqual(['Estrelas', 'Recompensas', 'Caixa de tarefas', 'Lembretes']);
    expect(menu.getByRole('link', { name: 'Lembretes' }).getAttribute('href')).toContain('/calendar/reminders?from=tasks');
  });

  it('[RF-TAR-QUADRO-001] C02 a marked task counts in the progress and stays in place, looking done', async () => {
    await renderTasks();
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Treinar');
    await waitFor(() => expect(count(guilherme)).toBe('2 de 6'));
    expect(within(guilherme).getByRole('progressbar', { name: 'Guilherme: 2 de 6 tarefas feitas' }).getAttribute('aria-valuenow')).toBe('33');
    expect(titles(guilherme)).toContain('Treinar');
    expect(circle(guilherme, 'Treinar').closest('li')?.className).toContain('mfp-task-item--done');
  });

  it('[RF-TAR-QUADRO-001] C03 on the phone, the avatar of a member shows only their group', async () => {
    setViewport(390);
    await renderTasks();
    fireEvent.click(await screen.findByRole('button', { name: 'Marina' }));
    expect(screen.getAllByRole('region').map((r) => r.getAttribute('aria-label'))).toEqual(['Tarefas de Marina']);
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
    expect(screen.getAllByRole('region')).toHaveLength(5);
  });

  it('[RF-TAR-QUADRO-001] C03 a wide screen shows every group, without the choice', async () => {
    await renderTasks();
    await group('Lia');
    expect(screen.queryByRole('group', { name: 'De quem são as tarefas' })).toBeNull();
  });

  it('[RF-TAR-QUADRO-001] C04 a hidden part of the day leaves the screen, not the progress, and only on this device', async () => {
    const device = createMemoryDevice();
    await renderTasks('/tasks', { device });
    const marina = await group('Marina');
    fireEvent.click(within(marina).getByRole('button', { name: 'Manhã', expanded: true }));
    expect(titles(marina)).not.toContain('Devocional');
    expect(within(marina).getByRole('button', { name: 'Manhã · 2 tarefas', expanded: false })).toBeTruthy();
    expect(count(marina)).toBe('2 de 5');
    expect(device.hiddenParts('marina')).toEqual(['morning']);
    expect(titles(await group('Theo'))).toHaveLength(4);
  });

  it('[RF-TAR-QUADRO-001] C05 the open board moves to the new day at midnight', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 8, 23, 59, 30));
    await renderTasks('/tasks', { now: () => new Date() });
    expect(titles(await group('Guilherme'))).toContain('Levar o lixo');
    await act(() => vi.advanceTimersByTimeAsync(31_000));
    expect(await screen.findByText('qua., 9 de dez.')).toBeTruthy();
    await waitFor(async () => expect(titles(await group('Marina'))).toContain('Lavar a louça'));
    expect(screen.queryByRole('button', { name: 'Hoje' })).toBeNull();
  });

  it('[RF-TAR-QUADRO-001] C06 a mark made on another device shows in up to 60 seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { state } = await renderTasks();
    const marina = await group('Marina');
    const day = state.days.get('2026-12-08')!;
    const task = day.members[1]!.occurrences.find((o) => o.title === 'Lavar o banheiro')!;
    state.days.set('2026-12-08', withOccurrence(day, marked(task, 'marina', '2026-12-08', new Date())));
    expect(REFRESH_EVERY_MS).toBeLessThan(60_000);
    await act(() => vi.advanceTimersByTimeAsync(REFRESH_EVERY_MS + 100));
    await waitFor(() => expect(count(marina)).toBe('3 de 5'));
  });

  it('[RF-TAR-QUADRO-001] C07 a family without tasks reads what a routine and a chore are', async () => {
    await renderTasks('/tasks', { which: 'empty' });
    expect(await screen.findByRole('heading', { name: 'Comece pela primeira tarefa' })).toBeTruthy();
    expect(screen.getByText('rotina').tagName).toBe('STRONG');
    expect(screen.getByText('tarefa doméstica').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: 'Criar uma rotina' }).getAttribute('href')).toContain('/tasks/new?type=routine');
    expect(screen.getByRole('link', { name: 'Criar uma tarefa doméstica' }).getAttribute('href')).toContain('/tasks/new?type=chore');
  });

  it('says it could not load and tries again', async () => {
    const getBoard = vi.fn().mockRejectedValueOnce(new Error('down'));
    const { calls } = await renderTasks('/tasks', { gateway: { getBoard } });
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(calls.getBoard).toHaveBeenCalledTimes(2));
  });

  it('a link to a task that no longer exists says so and shows the board', async () => {
    const { location } = await renderTasks('/tasks?task=s-old:2026-12-08:guilherme');
    expect(await screen.findByText('Esta tarefa não existe mais.')).toBeTruthy();
    expect(await group('Guilherme')).toBeTruthy();
    expect(location()).toBe('/tasks');
  });

  it('[RF-TAR-QUADRO-001] C07 a day off of a family that has tasks keeps the days and does not teach how to start', async () => {
    const state = createFakeTasksState();
    state.days.set('2026-12-08', { date: '2026-12-08', open: [], members: [] });
    await renderTasks('/tasks', { state });
    expect(await screen.findByRole('button', { name: 'Próximo' })).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('status', { name: 'Carregando as tarefas' })).toBeNull());
    expect(screen.queryByRole('heading', { name: 'Comece pela primeira tarefa' })).toBeNull();
  });
});
