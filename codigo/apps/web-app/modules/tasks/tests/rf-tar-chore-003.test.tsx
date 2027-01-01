// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { chore, circle, group, headings, item, renderTasks, stateWith, titles } from './harness.tsx';

const RUBBISH = 'Levar o lixo';
const BATHROOM = 'Limpar o banheiro';
// Tuesdays and Fridays; the example's "today" is moved to the Friday.
const FRIDAY = () => new Date(2026, 11, 11, 9, 40);
const only = (region: HTMLElement, title: string) => titles(region).filter((t) => t === title);
const isDone = (region: HTMLElement, title: string) => circle(region, title).getAttribute('aria-checked') === 'true';
const backToToday = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Hoje' }));
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Hoje' })).toBeNull());
};

describe('RF-TAR-CHORE-003 O novo ciclo encerra a pendência anterior', () => {
  it('[RF-TAR-CHORE-003] C01 one only on the board, the one of the new cycle; the one before stays undone on its day', async () => {
    const state = stateWith({
      '2026-12-04': [chore('s-banheiro', BATHROOM, 'guilherme', '2026-12-04', { state: 'notDone' })],
      '2026-12-11': [chore('s-banheiro', BATHROOM, 'guilherme', '2026-12-11')],
    });
    await renderTasks('/tasks?date=2026-12-04', { state, now: FRIDAY });
    const before = await group('Guilherme');
    expect(only(before, BATHROOM)).toHaveLength(1);
    expect(isDone(before, BATHROOM)).toBe(false);
    await backToToday();
    const today = await group('Guilherme');
    expect(only(today, BATHROOM)).toHaveLength(1);
    expect(isDone(today, BATHROOM)).toBe(false);
    expect(headings(today)).not.toContain('Pendentes');
  });

  it('[RF-TAR-CHORE-003] C02 two days in the same week: the Friday one starts to do, and Tuesday leaves the pending ones', async () => {
    await renderTasks('/tasks', { which: 'newCycle', now: FRIDAY });
    const guilherme = await group('Guilherme');
    expect(only(guilherme, RUBBISH)).toHaveLength(1);
    expect(isDone(guilherme, RUBBISH)).toBe(false);
    expect(headings(guilherme)[0]).toBe('Pendentes');
    expect(item(guilherme, RUBBISH).textContent).not.toContain('Desde');
  });

  it('[RF-TAR-CHORE-003] C03 done late, before the new cycle: the new one starts to do and the one before stays done', async () => {
    const done = { countsFor: 'guilherme', markedBy: 'guilherme', completedAt: '2026-12-09T12:00:00.000Z', date: '2026-12-09' };
    const state = stateWith({
      '2026-12-09': [chore('s-lixo', RUBBISH, 'guilherme', '2026-12-08', { state: 'done', completion: done })],
    });
    await renderTasks('/tasks?date=2026-12-09', { state, now: FRIDAY });
    expect(isDone(await group('Guilherme'), RUBBISH)).toBe(true);
    await backToToday();
    const today = await group('Guilherme');
    expect(only(today, RUBBISH)).toHaveLength(1);
    expect(isDone(today, RUBBISH)).toBe(false);
  });

  it('[RF-TAR-CHORE-003] C04 two devices in different zones: each one sees the cycle of its own day', async () => {
    const late = await renderTasks('/tasks', { which: 'newCycle', now: () => new Date(2026, 11, 8, 23, 30) });
    expect(item(await group('Guilherme'), RUBBISH)).toBeTruthy();
    expect(late.calls.getBoard.mock.calls[0]![0]).toMatchObject({ from: '2026-12-08', today: '2026-12-08' });
    cleanup();
    const next = await renderTasks('/tasks', { which: 'newCycle', now: FRIDAY });
    expect(only(await group('Guilherme'), RUBBISH)).toHaveLength(1);
    expect(next.calls.getBoard.mock.calls[0]![0]).toMatchObject({ from: '2026-12-11', today: '2026-12-11' });
  });
});
