// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, family, groupItems, heading, renderFoods } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-004 Adicionar alimento do catálogo base ao catálogo da família', () => {
  it('[RF-ALI-ALIMENTO-004] C01 Adicionar', async () => {
    const h = await renderFoods('/foods/alimento-iogurte-natural-integral');
    await heading('Iogurte natural integral');
    // The portion is picked among the food's measures (prototype Alimentos, detalheBase).
    fireEvent.click(screen.getByRole('radio', { name: /1 pote/ }));
    fireEvent.click(screen.getByRole('radio', { name: /1 xícara/ }));
    await click('Adicionar ao catálogo da família');
    expect(await screen.findByText('Iogurte natural integral agora é da família.')).toBeTruthy();
    const added = family(h.state, 'Iogurte natural integral')!;
    expect(added.per100).toEqual({ kcal: 61, proteinG: 3.5, carbsG: 4.7, fatG: 2.9 });
    expect((added.measures[0] as { baseAmount: number }).baseAmount).toBe(240);
    await waitFor(() => expect(groupItems('Da família (4)')).toContain('Iogurte natural integral'));
  });

  it('[RF-ALI-ALIMENTO-004] C02 Já adicionado', async () => {
    const h = await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading('Arroz branco cozido');
    // Another adult copied it after this screen read the food: the refusal says so.
    await h.gateway.addFoodToFamilyCatalog('familia-guilherme', 'alimento-arroz-branco-cozido');
    await click('Adicionar ao catálogo da família');
    expect(await screen.findByText('Já está no catálogo da família')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar ao catálogo da família' })).toBeNull();
  });

  it('[RF-ALI-ALIMENTO-004] C02 Já adicionado: the action is not offered when the family already has the copy', async () => {
    await renderFoods('/foods/alimento-arroz-branco-cozido', { persona: 'alreadyInFamily' });
    expect(await screen.findByText('Já está no catálogo da família')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar ao catálogo da família' })).toBeNull();
  });
});
