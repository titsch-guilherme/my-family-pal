// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { allFoodNames, click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-012 Categoria do alimento', () => {
  it('[RF-ALI-ALIMENTO-012] C01 Escolher a categoria', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Filé de frango');
    fireEvent.change(screen.getByLabelText('Categoria'), { target: { value: 'poultry' } });
    type('Proteína', '23');
    type('Carboidrato', '0');
    type('Gordura', '2');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Filé de frango')?.category).toBe('poultry'));
  });

  it('[RF-ALI-ALIMENTO-012] C02 Filtrar a busca', async () => {
    await renderFoods('/foods');
    await screen.findByText('Da família (3)');
    fireEvent.click(screen.getByRole('radio', { name: 'Aves' }));
    await waitFor(() => expect(allFoodNames()).toEqual(['Peito de frango grelhado']));
    type('Buscar alimento', 'frango');
    await waitFor(() => expect(allFoodNames()).toEqual(['Peito de frango grelhado']));
  });
});
