// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-016 Cadastrar pela porção do rótulo', () => {
  it('[RF-ALI-ALIMENTO-016] C01 Valores por porção', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Biscoito de aveia');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    type('Porção do rótulo', '30');
    type(/Nome da porção/, '3 biscoitos');
    type('Calorias', '135');
    type('Proteína', '3');
    type('Carboidrato', '20');
    type('Gordura', '5');
    expect(screen.getByText('O app guarda por 100 g (450 kcal) e cria a medida “3 biscoitos = 30 g”.')).toBeTruthy();
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Biscoito de aveia')).toBeTruthy());
    const food = family(h.state, 'Biscoito de aveia')!;
    expect(food.per100).toEqual({ kcal: 450, proteinG: 10, carbsG: 66.7, fatG: 16.7 });
    expect(food.measures[0]).toMatchObject({ kind: 'serving', name: '3 biscoitos', baseAmount: 30 });
  });
});
