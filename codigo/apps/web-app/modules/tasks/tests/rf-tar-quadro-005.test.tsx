// @vitest-environment jsdom
import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { marked, withOccurrence } from '../src/domain/board.ts';
import { circle, count, group, mark, renderTasks, setOnline, titles } from './harness.tsx';

const checked = (region: HTMLElement, title: string) => circle(region, title).getAttribute('aria-checked') === 'true';

describe('RF-TAR-QUADRO-005 Marcar e desmarcar como feita', () => {
  it('[RF-TAR-QUADRO-005] C01 one tap marks at once, before the service answers', async () => {
    let answer = () => {};
    const { calls } = await renderTasks('/tasks', { gateway: { complete: () => new Promise<void>((resolve) => (answer = resolve)) } });
    const marina = await group('Marina');
    mark(marina, 'Colocar ração');
    await waitFor(() => expect(checked(marina, 'Colocar ração')).toBe(true));
    expect(calls.complete).toHaveBeenCalledExactlyOnceWith({ familyId: 'familia-guilherme', occurrenceKey: 's-racao:2026-12-08:marina:evening', date: '2026-12-08', today: '2026-12-08' });
    await act(async () => answer());
  });

  it('[RF-TAR-QUADRO-005] C02 another tap takes it back to how it was', async () => {
    const { calls } = await renderTasks();
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Levar o carro à revisão');
    await waitFor(() => expect(checked(guilherme, 'Levar o carro à revisão')).toBe(true));
    await waitFor(() => expect(calls.getBoard.mock.calls.length).toBeGreaterThan(1));
    mark(guilherme, 'Levar o carro à revisão');
    await waitFor(() => expect(checked(guilherme, 'Levar o carro à revisão')).toBe(false));
    expect(calls.reopen).toHaveBeenCalledExactlyOnceWith({ familyId: 'familia-guilherme', occurrenceKey: 's-carro:2026-12-07:guilherme', today: '2026-12-08' });
    expect(titles(guilherme)[0]).toBe('Levar o carro à revisão');
    expect(count(guilherme)).toBe('1 de 6');
  });

  it('[RF-TAR-QUADRO-005] C03 marking in the group of another member counts for them', async () => {
    const { state } = await renderTasks();
    const lia = await group('Lia');
    mark(lia, 'Guardar os brinquedos');
    await waitFor(() => expect(count(lia)).toBe('3 de 4'));
    await waitFor(() => {
      const done = state.days.get('2026-12-08')!.members[3]!.occurrences.find((o) => o.title === 'Guardar os brinquedos')!;
      expect(done.completion).toMatchObject({ countsFor: 'lia', markedBy: 'guilherme' });
    });
  });

  it('[RF-TAR-QUADRO-005] C04 the first mark stands when two devices mark almost together', async () => {
    const { state } = await renderTasks();
    const marina = await group('Marina');
    const day = state.days.get('2026-12-08')!;
    const task = day.members[1]!.occurrences.find((o) => o.title === 'Lavar o banheiro')!;
    state.days.set('2026-12-08', withOccurrence(day, marked(task, 'marina', '2026-12-08', new Date())));
    mark(marina, 'Lavar o banheiro');
    await waitFor(() => expect(count(marina)).toBe('3 de 5'));
    expect(state.days.get('2026-12-08')!.members[1]!.occurrences[0]!.completion?.markedBy).toBe('marina');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('[RF-TAR-QUADRO-005] C05 offline nothing changes and the app says why', async () => {
    const { calls } = await renderTasks();
    const guilherme = await group('Guilherme');
    act(() => setOnline(false));
    mark(guilherme, 'Treinar');
    expect(await screen.findByText('Para marcar tarefas, é preciso estar online.')).toBeTruthy();
    expect(checked(guilherme, 'Treinar')).toBe(false);
    expect(calls.complete).not.toHaveBeenCalled();
    expect(screen.getByText(/^Você está sem conexão\. Este é o quadro das/)).toBeTruthy();
  });

  it('[RF-TAR-QUADRO-005] a mark the service refuses goes back, and the others stay', async () => {
    await renderTasks('/tasks', {
      gateway: {
        complete: async ({ occurrenceKey }) => {
          await new Promise((resolve) => setTimeout(resolve, 20));
          if (occurrenceKey.startsWith('s-treinar')) throw new Error('down');
        },
      },
    });
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Treinar');
    await waitFor(() => expect(checked(guilherme, 'Treinar')).toBe(true));
    expect(await screen.findByText('Não foi possível concluir. Verifique a conexão e tente de novo.')).toBeTruthy();
    expect(checked(guilherme, 'Treinar')).toBe(false);
    expect(checked(guilherme, 'Café')).toBe(true);
  });

  it('[RF-TAR-QUADRO-005] C02 unmarking before the mark is saved waits for it, so the service ends unmarked', async () => {
    const saved: string[] = [];
    let answer = () => {};
    const { calls } = await renderTasks('/tasks', {
      gateway: {
        complete: () => new Promise<void>((resolve) => (answer = () => (saved.push('complete'), resolve()))),
        reopen: async () => void saved.push('reopen'),
      },
    });
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Treinar');
    await waitFor(() => expect(checked(guilherme, 'Treinar')).toBe(true));
    await waitFor(() => expect(calls.complete).toHaveBeenCalledOnce());
    mark(guilherme, 'Treinar');
    await waitFor(() => expect(checked(guilherme, 'Treinar')).toBe(false));
    expect(calls.reopen).not.toHaveBeenCalled();
    await act(async () => answer());
    await waitFor(() => expect(saved).toEqual(['complete', 'reopen']));
  });

  it('[RF-TAR-QUADRO-005] C06 a past day is corrected on that day, and today does not change', async () => {
    const { calls, state } = await renderTasks('/tasks?date=2026-12-07');
    expect(await screen.findByText('Esqueceu de marcar algo? Dá para corrigir os últimos 7 dias.')).toBeTruthy();
    const guilherme = await group('Guilherme');
    mark(guilherme, 'Fio dental');
    await waitFor(() => expect(count(guilherme)).toBe('4 de 5'));
    expect(calls.complete.mock.calls[0]![0]).toMatchObject({ date: '2026-12-07', today: '2026-12-08' });
    expect(state.days.has('2026-12-08')).toBe(false);
  });
});
