// @vitest-environment jsdom
// A family created after the menu remote was loaded (E2E against dev, 2026-12-18): "Não foi possível carregar" until a
// reload. The context now asks again while it has no family, and "Tentar de novo" asks for the context.
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { renderMenu } from './harness.tsx';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('RF-ALI-CARDAPIO-001 o cardápio abre com a família criada depois de o módulo carregar', () => {
  it('[RF-ALI-CARDAPIO-001] o contexto ainda sem a família logo depois de criá-la: a semana espera e abre', async () => {
    const fake = createFakeMenuGateway(createFakeMenuState());
    let reads = 0;
    await renderMenu('/menu', { gateway: { getContext: async (call) => (++reads === 1 ? null : fake.getContext(call)) } });
    await screen.findByText('Esta semana', undefined, { timeout: 3_000 });
  });

  it('[RF-ALI-CARDAPIO-001] sem família quando abriu; criada depois, "Tentar de novo" abre a semana', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fake = createFakeMenuGateway(createFakeMenuState());
    let created = false;
    await renderMenu('/menu', { gateway: { getContext: async (call) => (created ? fake.getContext(call) : null) } });
    await vi.advanceTimersByTimeAsync(10_000);
    await screen.findByText('Não foi possível carregar');
    created = true;
    fireEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    await screen.findByText('Esta semana');
  });

  it('[RF-ALI-CARDAPIO-001] o contexto guarda os membros: Família o lê de novo depois de uma mudança na família (meta.household, revisão do PR 427)', async () => {
    const h = await renderMenu('/menu');
    await screen.findByText('Esta semana');
    const reads = h.calls.getContext.mock.calls.length;
    await h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true });
    expect(h.calls.getContext.mock.calls.length).toBeGreaterThan(reads);
  });
});
