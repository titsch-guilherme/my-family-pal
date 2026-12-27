// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeTasksGateway, createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import { findOccurrence } from '../src/domain/board.ts';
import type { TasksGateway } from '../src/domain/tasks-gateway.ts';
import { chore, group, item, mark, press, renderNew, renderTasks, stateWith, tick, titles, type, withMore } from './harness.tsx';

describe('RF-TAR-CHORE-004 Repetir a partir da conclusão', () => {
  it('[RF-TAR-CHORE-004] C01 some time after it is done', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Trocar o filtro da água');
    tick(/^Repetir/);
    press('Depois de feita');
    press('meses');
    press('Aumentar o intervalo');
    press('Aumentar o intervalo');
    expect(screen.getByText('Se for feita hoje, a próxima fica para 8 de mar. de 2027.')).toBeTruthy();
    // Neither the weekdays nor the end belong to this repetition.
    expect(screen.queryByRole('group', { name: 'Dias da semana' })).toBeNull();
    expect(screen.queryByLabelText(/^Termina em/)).toBeNull();
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ date: '2026-12-08', recurrence: { mode: 'afterCompletion', delay: { unit: 'month', interval: 3 } } })));
  });

  it('[RF-TAR-CHORE-004] C02 at once', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Encher a jarra de água');
    tick(/^Repetir/);
    press('Depois de feita');
    press('Logo em seguida');
    expect(screen.queryByRole('group', { name: 'A cada' })).toBeNull();
    press('Salvar');
    await waitFor(() => expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ recurrence: { mode: 'afterCompletion', delay: null } })));
  });

  it('[RF-TAR-CHORE-004] C03 while it is not done, only the pending one is there', async () => {
    const filter = chore('s-filtro', 'Trocar o filtro do ar', 'guilherme', '2026-11-24', { state: 'pending' });
    await renderTasks('/tasks', { state: stateWith({ '2026-12-08': [filter] }) });
    const guilherme = await group('Guilherme');
    expect(titles(guilherme).filter((title) => title === filter.title)).toHaveLength(1);
    expect(within(item(guilherme, filter.title)).getByText('Desde ter., 24 de nov.')).toBeTruthy();
    press('Semana');
    const table = await screen.findByRole('table');
    expect(within(table).getAllByText(filter.title)).toHaveLength(1);
  });

  it('[RF-TAR-CHORE-004] C04 unmarking it takes the next one away and leaves this one to do', async () => {
    const jug = chore('s-jarra', 'Encher a jarra de água', 'guilherme', '2026-12-08');
    const next = { ...jug, occurrenceKey: `${jug.occurrenceKey}:2` };
    // The next one only exists in the service while this one is done.
    const state = createFakeTasksState();
    state.edits.push((day) => (day.date === jug.date ? withMore(day, [jug]) : day));
    const fake = createFakeTasksGateway(state, FAKE_NOW);
    const getBoard: TasksGateway['getBoard'] = async (period) =>
      (await fake.getBoard(period)).map((day) => (findOccurrence(day, jug.occurrenceKey)?.state === 'done' ? withMore(day, [next]) : day));
    await renderTasks('/tasks', { state, gateway: { getBoard } });
    const guilherme = await group('Guilherme');
    const circles = () => within(guilherme).getAllByRole('checkbox', { name: new RegExp(jug.title) }).map((c) => c.getAttribute('aria-checked'));
    mark(guilherme, jug.title);
    await waitFor(() => expect(circles().sort()).toEqual(['false', 'true']));
    fireEvent.click(within(guilherme).getByRole('checkbox', { name: `Desmarcar ${jug.title}` }));
    await waitFor(() => expect(circles()).toEqual(['false']));
  });
});
