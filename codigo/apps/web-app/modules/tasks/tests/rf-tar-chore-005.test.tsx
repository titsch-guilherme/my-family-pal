// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Occurrence } from '../src/domain/board.ts';
import { count, group, mark, openTask, option, options, renderTasks, titles } from './harness.tsx';

const open = () => screen.findByRole('region', { name: 'Tarefas livres' });

describe('RF-TAR-CHORE-005 Deixar livre para quem puder fazer', () => {
  it('[RF-TAR-CHORE-005] C01 an open task shows once, in "Livres"', async () => {
    await renderTasks();
    expect(titles(await open())).toEqual(['Regar as plantas', 'Buscar a encomenda na portaria']);
    expect(screen.getAllByText('Regar as plantas')).toHaveLength(1);
  });

  it('[RF-TAR-CHORE-005] C02 who marks it did it, and can change it to another member', async () => {
    const { calls, state } = await renderTasks();
    const free = await open();
    mark(free, 'Regar as plantas');
    expect(await within(free).findByText('Feita por Guilherme')).toBeTruthy();
    expect(count(await group('Guilherme'))).toBe('1 de 6');
    expect(await screen.findByText('Feita por Guilherme.')).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Trocar' }));
    const sheet = await screen.findByRole('dialog', { name: 'Quem fez “Regar as plantas”?' });
    expect(within(sheet).getByText('As 3 estrelas vão para quem fez.')).toBeTruthy();
    expect(options(sheet)).toEqual(['Guilherme (você)', 'Marina', 'Theo', 'Lia']);
    expect(option(sheet, 'Guilherme (você)').getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(option(sheet, 'Theo'));
    expect(await within(free).findByText('Feita por Theo')).toBeTruthy();
    expect(calls.complete.mock.calls.at(-1)![0]).toMatchObject({ completedBy: 'theo', date: '2026-12-08' });
    await waitFor(() => expect(state.days.get('2026-12-08')!.open[0]!.completion?.countsFor).toBe('theo'));
  });

  it('[RF-TAR-CHORE-005] C03 "Pegar para mim" moves it to the own group only this time, and it can be given back', async () => {
    await renderTasks();
    fireEvent.click(option(await openTask(await open(), 'Regar as plantas'), 'Pegar para mim'));
    const guilherme = await group('Guilherme');
    await waitFor(() => expect(count(guilherme)).toBe('1 de 7'));
    expect(titles(await open())).toEqual(['Buscar a encomenda na portaria']);
    expect(await screen.findByText('“Regar as plantas” é sua desta vez.')).toBeTruthy();
    const sheet = await openTask(guilherme, 'Regar as plantas');
    expect(await within(sheet).findByText('Tarefa doméstica livre · é sua desta vez · 3 estrelas')).toBeTruthy();
    expect(options(sheet)).toEqual(['Marcar como feita', 'Devolver', 'Pular desta vez', 'Abrir cronômetro', 'Editar', 'Guardar na caixa de tarefas', 'Excluir']);
    fireEvent.click(option(sheet, 'Devolver'));
    await waitFor(async () => expect(titles(await open())).toContain('Regar as plantas'));
    expect(count(guilherme)).toBe('1 de 6');
  });

  it('[RF-TAR-CHORE-005] C04 when somebody took it before, says whose it is', async () => {
    await renderTasks('/tasks', { gateway: { claim: async () => ({ memberId: 'marina' }) as Occurrence } });
    fireEvent.click(option(await openTask(await open(), 'Regar as plantas'), 'Pegar para mim'));
    expect(await screen.findByText('Marina já pegou esta tarefa.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Devolver' })).toBeNull();
  });
});
