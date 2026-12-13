// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-011 Alimento líquido em mililitros', () => {
  it('[RF-ALI-ALIMENTO-011] C01 Cadastrar em mL', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    type('Nome', 'Suco de laranja integral');
    fireEvent.click(screen.getByRole('radio', { name: 'Líquido (mL)' }));
    type('Carboidrato', '10');
    type('Proteína', '0,7');
    type('Gordura', '0,2');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Suco de laranja integral')).toBeTruthy());
    expect(family(h.state, 'Suco de laranja integral')!.state).toBe('liquid');
    cleanup();
    await renderFoods(`/foods/${family(h.state, 'Suco de laranja integral')!.foodId}`, { state: h.state });
    expect(await screen.findByRole('heading', { name: 'Informação nutricional (por 100 mL)' })).toBeTruthy();
  });
});
