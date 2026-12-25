// @vitest-environment jsdom
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { count, createMemoryDevice, group, mark, renderTasks, setReducedMotion } from './harness.tsx';

const confetti = () => document.querySelector('.tk-party__bits');

describe('RF-TAR-QUADRO-010 Comemorar ao concluir todas as tarefas', () => {
  it('[RF-TAR-QUADRO-010] C01 the last task of the day celebrates in the group of who finished', async () => {
    await renderTasks('/tasks', { which: 'almostDone' });
    const guilherme = await group('Guilherme');
    expect(count(guilherme)).toBe('5 de 6');
    expect(screen.queryByText('Tudo feito hoje!')).toBeNull();
    mark(guilherme, 'Fio dental');
    expect(await within(guilherme).findByText('Tudo feito hoje!')).toBeTruthy();
    expect(within(guilherme).getByText('6 de 6, Guilherme.')).toBeTruthy();
    expect(confetti()).toBeTruthy();
  });

  it('[RF-TAR-QUADRO-010] C02 once a day on this device', async () => {
    const device = createMemoryDevice();
    const { calls } = await renderTasks('/tasks', { which: 'almostDone', device });
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Fio dental');
    await screen.findByText('Tudo feito hoje!');
    expect(device.celebrated('guilherme')).toBe('2026-12-08');
    mark(guilherme, 'Fio dental');
    await waitFor(() => expect(screen.queryByText('Tudo feito hoje!')).toBeNull());
    await waitFor(() => expect(calls.reopen).toHaveBeenCalledOnce());
    mark(guilherme, 'Fio dental');
    await waitFor(() => expect(count(guilherme)).toBe('6 de 6'));
    await waitFor(() => expect(calls.complete).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('Tudo feito hoje!')).toBeNull();
  });

  it('[RF-TAR-QUADRO-010] C03 with less motion, only the message', async () => {
    setReducedMotion(true);
    await renderTasks('/tasks', { which: 'almostDone' });
    mark(await group('Guilherme'), 'Fio dental');
    expect(await screen.findByText('Tudo feito hoje!')).toBeTruthy();
    expect(confetti()).toBeNull();
  });

  it('[RF-TAR-QUADRO-010] C04 a member without tasks, or a day already complete when opened, does not celebrate', async () => {
    await renderTasks('/tasks', { which: 'allDone' });
    expect(count(await group('Guilherme'))).toBe('6 de 6');
    expect(screen.queryByText('Tudo feito hoje!')).toBeNull();
  });

  it('[RF-TAR-QUADRO-010] C05 completing a past day does not celebrate', async () => {
    const { calls } = await renderTasks('/tasks?date=2026-12-07');
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Fio dental');
    mark(guilherme, 'Levar o carro à revisão');
    await waitFor(() => expect(count(guilherme)).toBe('5 de 5'));
    await waitFor(() => expect(calls.getBoard.mock.calls.length).toBeGreaterThan(1));
    expect(screen.queryByText('Tudo feito hoje!')).toBeNull();
  });
});
