// @vitest-environment jsdom
// A family created after the foods remote was loaded (E2E against dev, 2026-12-18): the context said "no family" and
// the list showed "Não foi possível carregar"; "Tentar de novo" then asked SearchFoods with an empty familyId (400).
// The context now asks again while it has no family, and the retry asks for the context, never the search without it.
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderFoods } from './harness.tsx';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { untilFamily } from '../src/adapters/inbound/ui/use-foods.ts';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const noFamilyCalls = (calls: ReturnType<typeof vi.fn>) => calls.mock.calls.filter((c) => !c[0]).length;

describe('RF-ALI-ALIMENTO-001 a lista abre com a família criada depois de o módulo carregar', () => {
  it('[RF-ALI-ALIMENTO-001] o contexto ainda sem a família logo depois de criá-la: a lista espera e abre', async () => {
    const state = createFakeFoodsState();
    let reads = 0;
    const h = await renderFoods('/foods', { state, gateway: { getContext: async () => (++reads === 1 ? null : state.context) } });
    await screen.findByText('Da família (3)', undefined, { timeout: 3_000 });
    expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    expect(noFamilyCalls(h.calls.searchFoods)).toBe(0);
  });

  it('[RF-ALI-ALIMENTO-001] sem família quando abriu; criada depois, "Tentar de novo" lê o contexto e não busca sem família', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const state = createFakeFoodsState();
    let created = false;
    const h = await renderFoods('/foods', { state, gateway: { getContext: async () => (created ? state.context : null) } });
    await vi.advanceTimersByTimeAsync(10_000);
    await screen.findByText('Não foi possível carregar');
    created = true;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await screen.findByText('Da família (3)');
    expect(noFamilyCalls(h.calls.searchFoods)).toBe(0);
  });

  it('[RF-ALI-DIARIO-001] Diário sem família quando abriu; criada depois, "Tentar de novo" lê o contexto e não o diário sem família', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const state = createFakeFoodsState();
    let created = false;
    const h = await renderFoods('/diary', { state, gateway: { getContext: async () => (created ? state.context : null) } });
    await vi.advanceTimersByTimeAsync(10_000);
    await screen.findByText('Não foi possível carregar');
    created = true;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await waitFor(() => expect(screen.queryByText('Não foi possível carregar')).toBeNull());
    await screen.findByRole('heading', { name: 'Almoço' });
    expect(noFamilyCalls(h.calls.getFoodDiary)).toBe(0);
  });

  it('untilFamily lê de novo enquanto não há família e para na primeira resposta com ela', async () => {
    const answers = [null, null, { familyId: 'f-1' }];
    const read = vi.fn(async () => answers.shift() ?? null);
    expect(await untilFamily(read, undefined, [0, 0, 0, 0])).toEqual({ familyId: 'f-1' });
    expect(read).toHaveBeenCalledTimes(3);
    const never = vi.fn(async () => null);
    expect(await untilFamily(never, undefined, [0, 0])).toBeNull();
    expect(never).toHaveBeenCalledTimes(3);
  });

  it('[RF-ALI-ALIMENTO-001] o contexto guarda os membros: Família o lê de novo depois de uma mudança na família (meta.household, revisão do PR 427)', async () => {
    const h = await renderFoods('/foods');
    await screen.findByText('Da família (3)');
    const reads = h.calls.getContext.mock.calls.length;
    await h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true });
    expect(h.calls.getContext.mock.calls.length).toBeGreaterThan(reads);
  });
});
