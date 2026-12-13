// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { extraFood, heading, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-RESTRICAO-005 Avisos de restrição no alimento', () => {
  it('[RF-ALI-RESTRICAO-005] C01 Detalhe do alimento', async () => {
    // Guilherme is lactose intolerant (example data) and the yogurt is marked with milk.
    await renderFoods('/foods/alimento-iogurte-natural-integral');
    expect(await screen.findByText('Contém leite: atenção à intolerância à lactose de Guilherme')).toBeTruthy();
  });

  it('[RF-ALI-RESTRICAO-005] C03 Alimento sem informação', async () => {
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'alimento-bolo-de-fuba', name: 'Bolo de fubá', per100: { kcal: 320, proteinG: 5, carbsG: 50, fatG: 11 } }));
    await renderFoods('/foods/alimento-bolo-de-fuba', { state });
    await heading('Bolo de fubá');
    expect(screen.getByText('Alérgenos não informados')).toBeTruthy();
    expect(document.querySelector('.mfp-banner--warning')).toBeNull();
  });
});
