// @vitest-environment jsdom
import { cleanup, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const itemOf = (name: string) => screen.getByText(name).closest('.mfp-food-item') as HTMLElement;

describe('RF-ALI-ALIMENTO-015 Selo de verificado', () => {
  it('[RF-ALI-ALIMENTO-015] C01 Item curado do catálogo base', async () => {
    await renderFoods('/foods');
    await screen.findByText('Catálogo base');
    expect(within(itemOf('Arroz branco cozido')).getByText('Verificado')).toBeTruthy();
    expect(within(itemOf('Suco de laranja')).queryByText('Verificado')).toBeNull();
    cleanup();
    await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading('Arroz branco cozido');
    expect(screen.getByText('Verificado')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-015] C02 Alimento da família', async () => {
    const h = await renderFoods('/foods');
    await screen.findByText('Da família (3)');
    expect(within(itemOf('Pão de queijo da vó')).queryByText('Verificado')).toBeNull();
    // Added from the base and then edited: the seal goes away.
    const { foodId } = await h.gateway.addFoodToFamilyCatalog('familia-guilherme', 'alimento-peito-de-frango-grelhado');
    expect(family(h.state, 'Peito de frango grelhado')!.verified).toBe(true);
    cleanup();
    await renderFoods(`/foods/${foodId}/edit`, { state: h.state });
    await formReady();
    type('Gordura', '3,5');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Peito de frango grelhado')!.verified).toBe(false));
    expect(await heading('Peito de frango grelhado')).toBeTruthy();
    expect(screen.queryByText('Verificado')).toBeNull();
  });
});
