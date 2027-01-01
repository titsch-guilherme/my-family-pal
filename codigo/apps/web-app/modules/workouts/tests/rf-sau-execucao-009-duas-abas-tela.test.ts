// @vitest-environment jsdom
// The screen of a workout that another tab or device also changes (DIV-2789, DEC-2800): a set logged while what waited for
// the connection is on its way, the clock of a set, and a service that keeps moving on.
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSessionChanges } from '../src/adapters/inbound/ui/session-state.ts';
import type { ActiveSession, SessionSet } from '../src/domain/session.ts';
import { done, leave, ready, start, type Wire } from './two-tabs.ts';

const page = vi.hoisted(() => ({ uc: null as unknown, snacks: [] as string[] }));
vi.mock('../src/di/workouts-dependencies.tsx', () => ({ useSessionUseCases: () => page.uc }));
vi.mock('@mfp/ui', async (original) => ({ ...(await original<object>()), useSnackbar: () => (x: { text: string }) => page.snacks.push(x.text) }));

const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
async function open(count: number) {
  document.documentElement.lang = 'pt-BR';
  const p = await start(count);
  page.uc = p.uc;
  let now = (await p.uc.getActiveSession('m-1'))!;
  const { result } = renderHook(() => useSessionChanges('m-1', now, (s) => void (now = s)));
  const log = (ex: number, set: number, x: SessionSet = ready) => result.current.run((s) => p.uc.logged(s, ex, set, x), (s, base) => p.uc.saveSet(s, ex, set, base));
  const shown = (ex = 0) => now.exercises[ex]!.sets.map((x) => (x.completedAt ? `${x.reps}x${x.loadKg}` : '-'));
  return { ...p, log, shown, keep: (edit: (s: ActiveSession) => ActiveSession) => result.current.keep(edit), now: () => now };
}
const backOnline = async (p: { connection: { mode: string } }) => {
  p.connection.mode = 'on';
  window.dispatchEvent(new Event('online'));
  await tick();
};
const rows = (s: Wire, from: number, to: number) => {
  for (let i = from; i <= to; i += 1) s.exercises[0]!.sets[i] = { setIndex: i, ...done(8, 50 + i) };
};

afterEach(async () => {
  await leave();
  page.snacks.length = 0;
});

describe('RF-SAU-EXECUCAO-009 Sem rede, com o treino aberto em outra aba: a tela', () => {
  it('[RF-SAU-EXECUCAO-009] C02 a set logged while what waited is on its way: the sets of both tabs stay', async () => {
    const p = await open(4);
    p.connection.mode = 'off';
    await act(() => p.log(0, 0));
    p.there((s) => rows(s, 1, 2));
    let answer = () => {};
    p.reading.gate = new Promise((r) => (answer = r));
    await backOnline(p);
    let second = Promise.resolve();
    act(() => void (second = p.log(1, 0, { reps: 5, loadKg: 50 })));
    await act(async () => {
      answer();
      await second;
      await tick();
    });
    expect([p.sets(0), p.sets(1)]).toEqual([['12x14', '8x20', '8x20', '-'], ['5x50', '-']]);
    expect([p.shown(0), p.shown(1)]).toEqual([p.sets(0), p.sets(1)]);
  });

  it('[RF-SAU-EXECUCAO-009] C02 the set whose clock runs here was done in the other tab: the clock goes to the next one, or to one more', async () => {
    for (const [last, result] of [[0, ['8x20', '5x99', '-']], [2, ['8x20', '8x20', '8x20', '5x99']]] as const) {
      const p = await open(3);
      await act(() => p.keep((s) => ({ ...s, timer: { exercise: 0, set: 0, mode: 'stopwatch', phase: 'run', startedAt: Date.now() } })));
      p.connection.mode = 'off';
      await act(() => p.log(1, 0));
      p.there((s) => rows(s, 0, last));
      await act(() => backOnline(p));
      const timer = p.now().timer!;
      await act(() => p.log(timer.exercise, timer.set, { reps: 5, loadKg: 99 }));
      expect(p.sets(0)).toEqual(result);
      await leave();
    }
  });

  it('[RF-SAU-EXECUCAO-009] C02 the other tab keeps changing the workout while this one sends: the set waits on the screen and goes later', async () => {
    const p = await open(4);
    p.connection.mode = 'off';
    await act(() => p.log(0, 0));
    p.there((s) => rows(s, 2, 2));
    p.reading.then = () => p.there(() => undefined);
    p.connection.mode = 'on';
    await act(() => p.log(0, 1));
    expect(p.shown()).toEqual(['12x14', '12x14', '-', '-']);
    expect(page.snacks).toEqual(['Não sincronizada']);
    p.reading.then = null;
    await act(() => backOnline(p));
    expect(p.sets(0)).toEqual(['12x14', '12x14', '8x20', '-']);
    expect(p.shown()).toEqual(p.sets(0));
  });
});
