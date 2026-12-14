// @vitest-environment jsdom
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { extraFood, heading, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-014 Distribuição de macros', () => {
  it('[RF-ALI-ALIMENTO-014] C01 Distribuição no detalhe', async () => {
    const state = createFakeFoodsState();
    // 26 g carbs, 4 g protein, 1 g fat per 100 g serving. The scenario prints 81/13/7, which adds up to 101; by the
    // rule (largest remainder, RN-ALI-ALIMENTO-016) it is 81/12/7 (DEC-071, example fixed in the next round).
    state.family.push(extraFood({ foodId: 'banana-da-terra', name: 'Banana-da-terra', per100: { kcal: 129, carbsG: 26, proteinG: 4, fatG: 1 }, measures: [{ measureId: 'm1', kind: 'serving', baseAmount: 100 }] }));
    await renderFoods('/foods/banana-da-terra', { state });
    await heading('Banana-da-terra');
    const donut = screen.getByRole('img', { name: 'Carboidrato 81%, proteína 12%, gordura 7% das calorias' });
    expect(donut).toBeTruthy();
    const legend = [...document.querySelectorAll('.mfp-macro-split__legend dd')].map((el) => el.textContent);
    expect(legend).toEqual(['81%', '26 g', '12%', '4 g', '7%', '1 g']);
    expect(81 + 12 + 7).toBe(100);
  });

  it('[RF-ALI-ALIMENTO-014] C02 Alimento sem calorias de macros', async () => {
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'agua-com-gas', name: 'Água com gás', state: 'liquid', per100: { kcal: 0, carbsG: 0, proteinG: 0, fatG: 0 } }));
    await renderFoods('/foods/agua-com-gas', { state });
    await heading('Água com gás');
    expect(document.querySelector('.mfp-macro-split')).toBeNull();
  });
});
