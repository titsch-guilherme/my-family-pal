// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-006 Editar alimento próprio', () => {
  // The recalculation of recipes comes with the recipes capability (DEC-071); the web part is saving the change.
  it('[RF-ALI-ALIMENTO-006] C01 Edição propaga para receitas', async () => {
    const h = await renderFoods('/foods/alimento-pao-de-queijo-da-vo');
    await heading('Pão de queijo da vó');
    await click('Mais ações');
    await click('Editar');
    await formReady();
    expect((screen.getByLabelText('Gordura') as HTMLInputElement).value).toBe('15');
    type('Gordura', '16');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Pão de queijo da vó')!.per100.fatG).toBe(16));
    expect(h.calls.updateFood.mock.calls[0]![2]).toMatchObject({ values: { fatG: 16, carbsG: 35, proteinG: 7.5, kcal: 300 } });
    expect(await heading('Pão de queijo da vó')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-006] C02 Item do catálogo base', async () => {
    await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading('Arroz branco cozido');
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
    cleanup();
    await renderFoods('/foods/alimento-arroz-branco-cozido/edit');
    expect(await screen.findByText('Não foi possível carregar')).toBeTruthy();
  });
});
