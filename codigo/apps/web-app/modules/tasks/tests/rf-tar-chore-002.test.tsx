// @vitest-environment jsdom
import { within, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { group, headings, item, mark, renderTasks, titles } from './harness.tsx';

const CAR = 'Levar o carro à revisão';

// "Today" of the example is Tuesday 8 December, and the car was for Monday.
describe('RF-TAR-CHORE-002 Tarefa doméstica fica pendente até ser feita', () => {
  it('[RF-TAR-CHORE-002] C01 on top of the group, in "Pendentes", since the day it was for', async () => {
    await renderTasks();
    const guilherme = await group('Guilherme');
    expect(headings(guilherme)[0]).toBe('Pendentes');
    expect(titles(guilherme)[0]).toBe(CAR);
    expect(within(item(guilherme, CAR)).getByText('Desde seg., 7 de dez.')).toBeTruthy();
  });

  it('[RF-TAR-CHORE-002] C02 done later, it counts on the day it is done and leaves the pending ones', async () => {
    const { calls } = await renderTasks();
    const guilherme = await group('Guilherme');
    mark(guilherme, CAR);
    await waitFor(() => expect(calls.complete).toHaveBeenCalledWith(expect.objectContaining({ occurrenceKey: 's-carro:2026-12-07:guilherme', date: '2026-12-08' })));
    await waitFor(() => expect(within(guilherme).getByRole('checkbox', { name: `Desmarcar ${CAR}` }).getAttribute('aria-checked')).toBe('true'));
    expect(headings(guilherme)).not.toContain('Pendentes');
  });

  it('[RF-TAR-CHORE-002] C03 told by a text and an icon, not by the color of an error', async () => {
    await renderTasks();
    const pending = item(await group('Guilherme'), CAR);
    const since = within(pending).getByText('Desde seg., 7 de dez.');
    expect(since.querySelector('svg')).toBeTruthy();
    expect(pending.className).not.toMatch(/error|danger|late|overdue/);
    expect(pending.querySelector('[class*="error"], [class*="danger"], [role="alert"]')).toBeNull();
  });
});
