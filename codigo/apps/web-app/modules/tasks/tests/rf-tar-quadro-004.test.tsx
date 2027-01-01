// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createFakeTasksGateway, createFakeTasksState } from '../src/adapters/outbound/fake-tasks-gateway.ts';
import { FAKE_NOW } from '../src/di/local-adapters.local.ts';
import { renderTasks } from './harness.tsx';

const type = async (value: string) => fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar' }), { target: { value } });
const rows = () => [...document.querySelectorAll('.mfp-list-item')].map((e) => [e.querySelector('.mfp-list-item__title')?.textContent, e.querySelector('.mfp-list-item__meta')?.textContent]);

/** Keys so close together that nothing else runs in between; each one goes after what the field shows by then. */
const typeFast = (field: HTMLInputElement, keys: ReadonlyArray<string>) =>
  act(() => {
    for (const key of keys) {
      const typed = `${field.value}${key}`;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, typed);
      field.dispatchEvent(new InputEvent('input', { bubbles: true, data: key }));
      // What was just typed is still there when the handler ends.
      expect(field.value).toBe(typed);
    }
  });

describe('RF-TAR-QUADRO-004 Buscar uma tarefa', () => {
  it('[RF-TAR-QUADRO-004] C01 finds by the name, with the type, who does it and the next date', async () => {
    const { location } = await renderTasks();
    fireEvent.click(await screen.findByRole('link', { name: 'Buscar tarefa' }));
    await type('LAVAR');
    await waitFor(() =>
      expect(rows()).toEqual([
        ['Lavar o banheiro', 'Tarefa doméstica · Marina · próxima: hoje'],
        ['Lavar a louça', 'Tarefa doméstica · Revezamento de Guilherme e Marina · próxima: amanhã'],
        ['Lavar as mãos antes de comer', 'Rotina · Theo e Lia · próxima: hoje'],
      ]),
    );
    expect(location()).toBe('/tasks/search?q=LAVAR');
  });

  it('[RF-TAR-QUADRO-004] typing fast loses no letter, and the address follows', async () => {
    const { location } = await renderTasks('/tasks/search');
    const field = (await screen.findByRole('searchbox', { name: 'Buscar' })) as HTMLInputElement;
    typeFast(field, [...'lavar as mãos']);
    expect(field.value).toBe('lavar as mãos');
    await waitFor(() => expect(new URLSearchParams(location().split('?')[1]).get('q')).toBe('lavar as mãos'));
  });

  it('[RF-TAR-QUADRO-004] C01 a result opens the task on its day', async () => {
    const { location } = await renderTasks('/tasks/search?q=louca');
    fireEvent.click(await screen.findByRole('link', { name: /Lavar a louça/ }));
    expect(await screen.findByRole('dialog', { name: 'Lavar a louça' })).toBeTruthy();
    expect(location()).toBe('/tasks?date=2026-12-09&task=s-louca%3A2026-12-09%3Amarina');
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    await waitFor(() => expect(location()).toBe('/tasks?date=2026-12-09'));
  });

  it('[RF-TAR-QUADRO-004] C01 a pending one opens on the board of today; an open one says so', async () => {
    const { location } = await renderTasks('/tasks/search?q=revisao');
    const pending = await screen.findByRole('link', { name: /Levar o carro à revisão/ });
    expect(rows()[0]?.[1]).toBe('Tarefa doméstica · Guilherme · pendente desde seg., 7 de dez.');
    await type('regar');
    await waitFor(() => expect(rows()).toEqual([['Regar as plantas', 'Tarefa doméstica livre · próxima: hoje']]));
    expect(pending.getAttribute('href')).toContain('/tasks?task=s-carro');
    expect(location()).toBe('/tasks/search?q=regar');
  });

  it('[RF-TAR-QUADRO-004] C02 says when nothing was found and starts a task with the name that was typed', async () => {
    const { location } = await renderTasks('/tasks/search?q=Lavar%20o%20carro');
    expect(await screen.findByText('Nada com esse nome')).toBeTruthy();
    expect(rows()).toEqual([]);
    fireEvent.click(screen.getByRole('link', { name: /Lavar o carro/ }));
    await waitFor(() => expect(location()).toBe('/tasks/new?type=chore&title=Lavar+o+carro'));
    expect((await screen.findByDisplayValue('Lavar o carro')).tagName).toBe('INPUT');
  });

  it('[RF-TAR-QUADRO-004] asks from 2 characters on, and once when the typing pauses', async () => {
    const { calls } = await renderTasks('/tasks/search');
    await type(' l ');
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(calls.search).not.toHaveBeenCalled();
    await type('la');
    await type('lav');
    await waitFor(() => expect(calls.search).toHaveBeenCalledTimes(1));
    expect(calls.search.mock.calls[0]?.[0]).toEqual({ familyId: 'familia-guilherme', text: 'lav', today: '2026-12-08' });
  });

  it('[RF-TAR-QUADRO-004] C01 a task created since the board was read opens when the board is read again', async () => {
    const state = createFakeTasksState();
    const fake = createFakeTasksGateway(state, FAKE_NOW);
    let created = false;
    await renderTasks('/tasks', {
      state,
      gateway: {
        getBoard: async (period, call) => {
          const days = await fake.getBoard(period, call);
          return created ? days : days.map((day) => ({ ...day, members: day.members.map((m) => ({ ...m, occurrences: m.occurrences.filter((o) => o.title !== 'Lavar o banheiro') })) }));
        },
      },
    });
    await screen.findByRole('region', { name: 'Tarefas de Marina' });
    expect(screen.queryByText('Lavar o banheiro')).toBeNull();
    created = true;
    fireEvent.click(screen.getByRole('link', { name: 'Buscar tarefa' }));
    await type('banheiro');
    fireEvent.click(await screen.findByRole('link', { name: /Lavar o banheiro/ }));
    expect(await screen.findByRole('dialog', { name: 'Lavar o banheiro' })).toBeTruthy();
    expect(screen.queryByText('Esta tarefa não existe mais.')).toBeNull();
  });

  it('[RF-TAR-QUADRO-004] a task with nothing left to come has no day to open', async () => {
    const found = { seriesId: 's', occurrenceKey: null, type: 'chore' as const, title: 'Pintar o portão', icon: null, assignment: { kind: 'members' as const, memberIds: ['lia'] }, nextDate: null };
    await renderTasks('/tasks/search?q=pintar', { gateway: { search: async () => [found] } });
    expect(await screen.findByText('Tarefa doméstica · Lia')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Pintar/ })).toBeNull();
  });

  it('[RF-TAR-QUADRO-004] a failed search can be tried again', async () => {
    const search = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue([]);
    await renderTasks('/tasks/search?q=lavar', { gateway: { search } });
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Nada com esse nome')).toBeTruthy();
  });
});
