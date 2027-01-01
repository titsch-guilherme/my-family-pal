// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TaskRefusedError } from '../src/domain/tasks-gateway.ts';
import type { Occurrence } from '../src/domain/board.ts';
import { chore, circle, group, headings, openTask, option, press, renderNew, renderTasks, stateWith, titles, type } from './harness.tsx';

const order = () => [...document.querySelectorAll('.tk-block .mfp-list-item')].map((e) => e.querySelector('.mfp-list-item__title')?.textContent + ' ' + e.querySelector('.mfp-list-item__meta')?.textContent);

describe('RF-TAR-CHORE-007 Revezar entre membros', () => {
  it('[RF-TAR-CHORE-007] C01 one turn each, in the chosen order', async () => {
    const { calls } = await renderNew('chore');
    type('Título', 'Lavar a louça do jantar');
    press('Marina');
    press('Revezar');
    // Turns only exist in a task that repeats.
    expect((screen.getByRole('checkbox', { name: /^Repetir/ }) as HTMLInputElement).checked).toBe(true);
    press('dias');
    expect(order()).toEqual(['1. Guilherme Terça-feira, 8 de dez.', '2. Marina Quarta-feira, 9 de dez.']);
    expect(screen.getByText('A vez passa todo dia, mesmo quando alguém não faz.')).toBeTruthy();
    press('Mover Marina para cima');
    expect(order()).toEqual(['1. Marina Terça-feira, 8 de dez.', '2. Guilherme Quarta-feira, 9 de dez.']);
    expect(screen.queryByRole('button', { name: 'Mover Marina para cima' })).toBeNull();
    press('Salvar');
    await waitFor(() =>
      expect(calls.createChore).toHaveBeenCalledWith(expect.objectContaining({ assignment: { kind: 'rotation', memberIds: ['marina', 'guilherme'] }, recurrence: { mode: 'scheduled', frequency: 'daily', interval: 1 } })),
    );
  });

  const DISHES = 'Lavar a louça do almoço';
  const turn = (memberId: string, date: string, over: Partial<Occurrence> = {}) => chore('s-almoco', DISHES, memberId, date, over);

  it('[RF-TAR-CHORE-007] C02 who did not do it passes the turn, and it stays as not done on its day', async () => {
    const state = stateWith({ '2026-12-07': [turn('guilherme', '2026-12-07', { state: 'notDone' })], '2026-12-08': [turn('marina', '2026-12-08')] });
    await renderTasks('/tasks', { state });
    expect(titles(await group('Marina'))).toContain(DISHES);
    expect(titles(await group('Guilherme'))).not.toContain(DISHES);
    press('Anterior');
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain(DISHES));
    const monday = await group('Guilherme');
    expect(circle(monday, DISHES).getAttribute('aria-checked')).toBe('false');
    expect(headings(monday)).not.toContain('Pendentes');
  });

  it('[RF-TAR-CHORE-007] C03 another person only this time: the order of the next ones is not sent', async () => {
    const state = stateWith({ '2026-12-08': [turn('marina', '2026-12-08')], '2026-12-09': [turn('guilherme', '2026-12-09')] });
    const { calls } = await renderTasks('/tasks', { state });
    fireEvent.click(option(await openTask(await group('Marina'), DISHES), 'Passar para outra pessoa'));
    const sheet = await screen.findByRole('dialog', { name: 'Passar para outra pessoa' });
    await waitFor(() => expect(option(sheet, 'Guilherme (você)').hasAttribute('disabled')).toBe(false));
    fireEvent.click(option(sheet, 'Guilherme (você)'));
    await waitFor(async () => expect(titles(await group('Guilherme'))).toContain(DISHES));
    const { scope, occurrenceKey, changes } = calls.updateTask.mock.calls[0]![0];
    expect({ scope, occurrenceKey, changes }).toEqual({ scope: 'this', occurrenceKey: 's-almoco:2026-12-08:marina', changes: { assignment: { kind: 'members', memberIds: ['guilherme'] } } });
    press('Próximo');
    await waitFor(async () => expect(titles(await group('Marina'))).toContain('Lavar a louça'));
    expect(titles(await group('Guilherme'))).toContain(DISHES);
    expect(titles(await group('Marina'))).not.toContain(DISHES);
  });

  it.each([
    ['marked', 'Esta tarefa já foi marcada. Nada foi salvo.', false],
    ['tooManyChanges', 'Muitas mudanças de uma vez só nesta tarefa. Mude esta e as próximas.', true],
  ] as const)('[RF-TAR-CHORE-007] passing one on, refused as %s, says why', async (reason, text, stays) => {
    const state = stateWith({ '2026-12-08': [turn('marina', '2026-12-08')] });
    const { calls } = await renderTasks('/tasks', { state, gateway: { updateTask: async () => Promise.reject(new TaskRefusedError(reason)) } });
    fireEvent.click(option(await openTask(await group('Marina'), DISHES), 'Passar para outra pessoa'));
    const sheet = await screen.findByRole('dialog', { name: 'Passar para outra pessoa' });
    await waitFor(() => expect(option(sheet, 'Guilherme (você)').hasAttribute('disabled')).toBe(false));
    const reads = calls.getBoard.mock.calls.length;
    fireEvent.click(option(sheet, 'Guilherme (você)'));
    await screen.findByText(text);
    expect(screen.queryByRole('dialog', { name: 'Passar para outra pessoa' }) !== null).toBe(stays);
    if (!stays) await waitFor(() => expect(calls.getBoard.mock.calls.length).toBeGreaterThan(reads));
  });
});
