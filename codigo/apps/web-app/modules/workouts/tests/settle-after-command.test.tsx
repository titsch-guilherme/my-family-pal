// @vitest-environment jsdom
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SETTLE_DELAYS_MS, useCommand } from '../src/adapters/inbound/ui/library-common';

/**
 * After a command the module reads again with waits of 1, 2, 4 and 8 s and stops at the first read that differs from
 * what was on screen (DEC-372 brought to the web; review of PR 141 and PR 146). No fixed waits.
 */
let reads = 0;
let answer: () => string;
let fire: () => Promise<unknown>;
let other: () => string = () => 'outra';

function Probe() {
  const list = useQuery({ queryKey: ['health-workouts', 'probe'], queryFn: () => (reads++, answer()) });
  const second = useQuery({ queryKey: ['health-workouts', 'other'], queryFn: () => other() });
  const command = useCommand(async () => 'ok');
  fire = () => command.mutateAsync([]);
  return (
    <>
      <p>{list.data ?? '…'}</p>
      <p>{second.isError ? 'recusada' : (second.data ?? '…')}</p>
    </>
  );
}

const mount = async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <Probe />
    </QueryClientProvider>,
  );
  await act(() => vi.advanceTimersByTimeAsync(0));
};
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('reads after a command (RN-APP-DADOS-002)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    reads = 0;
    other = () => 'outra';
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('[RF-SAU-TREINO-011] C01 com a leitura em dia, a leitura que mostra a mudança e mais uma, 1 s depois', async () => {
    let saved = false;
    answer = () => (saved ? 'novo' : 'antigo');
    await mount();
    expect(reads).toBe(1);
    saved = true;
    await act(() => fire());
    expect(reads).toBe(2);
    await pass(20_000);
    expect(screen.getByText('novo')).toBeTruthy();
    expect(reads).toBe(3);
  });

  it('[RF-SAU-TREINO-011] C01 com a leitura atrasada, lê de novo em 1, 2 e 4 s e para uma leitura depois da mudança', async () => {
    let behind = true;
    answer = () => (behind ? 'antigo' : 'novo');
    await mount();
    await act(() => fire());
    expect(reads).toBe(2);
    await pass(999);
    expect(reads).toBe(2);
    await pass(1);
    expect(reads).toBe(3);
    behind = false;
    await pass(2000);
    expect(reads).toBe(4);
    await pass(4000);
    expect(reads).toBe(5);
    await pass(20_000);
    expect(screen.getByText('novo')).toBeTruthy();
    expect(reads).toBe(5);
  });

  it('[RF-SAU-TREINO-011] C01 uma leitura já mostra a mudança e outra ainda é recusada: as releituras seguem até ela chegar', async () => {
    // E2E journey 03 against dev (2026-12-14): one read model had the change, the reads stopped, and another query
    // stayed refused on screen.
    let saved = false;
    let ready = true;
    answer = () => (saved ? 'novo' : 'antigo');
    other = () => {
      if (!ready) throw new Error('refused');
      return 'outra';
    };
    await mount();
    saved = true;
    ready = false;
    await act(() => fire());
    await pass(1000);
    expect(screen.getByText('novo')).toBeTruthy();
    expect(screen.getByText('recusada')).toBeTruthy();
    await pass(2000);
    ready = true;
    await pass(4000);
    await pass(100);
    expect(screen.getByText('outra')).toBeTruthy();
  });

  it('[RF-SAU-TREINO-011] C01 com a tela fechada, as releituras param', async () => {
    answer = () => 'antigo';
    await mount();
    await act(() => fire());
    expect(reads).toBe(2);
    await pass(1000);
    expect(reads).toBe(3);
    cleanup();
    await pass(60_000);
    expect(reads).toBe(3);
  });

  it('[RF-SAU-TREINO-011] C01 sem mudança nenhuma, desiste depois de 8 s', async () => {
    answer = () => 'antigo';
    await mount();
    await act(() => fire());
    await pass(60_000);
    expect(reads).toBe(2 + SETTLE_DELAYS_MS.length);
  });
});
