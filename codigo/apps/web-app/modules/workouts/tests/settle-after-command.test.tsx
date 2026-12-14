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

function Probe() {
  const list = useQuery({ queryKey: ['health-workouts', 'probe'], queryFn: () => (reads++, answer()) });
  const command = useCommand(async () => 'ok');
  fire = () => command.mutateAsync([]);
  return <p>{list.data ?? '…'}</p>;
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
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('[RF-SAU-TREINO-011] C01 com a leitura em dia, uma leitura só', async () => {
    let saved = false;
    answer = () => (saved ? 'novo' : 'antigo');
    await mount();
    expect(reads).toBe(1);
    saved = true;
    await act(() => fire());
    await pass(20_000);
    expect(screen.getByText('novo')).toBeTruthy();
    expect(reads).toBe(2);
  });

  it('[RF-SAU-TREINO-011] C01 com a leitura atrasada, lê de novo em 1, 2 e 4 s e para quando a mudança chega', async () => {
    let behind = true;
    answer = () => (behind ? 'antigo' : 'novo');
    await mount();
    await act(() => fire());
    expect(reads).toBe(2);
    await pass(999);
    expect(reads).toBe(2);
    await pass(1);
    expect(reads).toBe(3);
    await pass(2000);
    expect(reads).toBe(4);
    behind = false;
    await pass(4000);
    expect(reads).toBe(5);
    await pass(20_000);
    expect(screen.getByText('novo')).toBeTruthy();
    expect(reads).toBe(5);
  });

  it('[RF-SAU-TREINO-011] C01 sem mudança nenhuma, desiste depois de 8 s', async () => {
    answer = () => 'antigo';
    await mount();
    await act(() => fire());
    await pass(60_000);
    expect(reads).toBe(2 + SETTLE_DELAYS_MS.length);
  });
});
