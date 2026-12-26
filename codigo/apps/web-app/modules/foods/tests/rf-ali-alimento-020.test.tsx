// @vitest-environment jsdom
// Branded products of Open Food Facts (RF-ALI-ALIMENTO-020). C04 to C07 are of the service: the order of the search, the
// code in both sources, the name in Portuguese and what stays out of the load.
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { click, extraFood, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const BAR = 'Honey oat granola bar';
const CODE = '0078000000017';
const OFF = 'Fonte: Open Food Facts (ODbL).';
const text = () => document.body.textContent ?? '';

describe('RF-ALI-ALIMENTO-020 Usar um produto de marca do Open Food Facts', () => {
  it('[RF-ALI-ALIMENTO-020] C01 Fonte do produto no detalhe', async () => {
    await renderFoods('/foods/barcode');
    await screen.findByLabelText('Código de barras');
    type('Código de barras', CODE);
    await click('Buscar');
    await heading(BAR);
    expect(screen.getByText(`Petiscos · catálogo base · Green Field · Código de barras ${CODE}`)).toBeTruthy();
    expect(screen.getByText(OFF)).toBeTruthy();
    expect(text()).toContain('40 g');
    expect(text()).toContain('450 kcal');
    expect(text()).not.toContain('USDA');
  });

  it('[RF-ALI-ALIMENTO-020] C01 a fonte aparece também em "Quanto?" e diz quando a equipe conferiu', async () => {
    const state = createFakeFoodsState();
    state.extra = state.extra.map((f) => (f.name === BAR ? { ...f, verified: true } : f));
    await renderFoods('/diary/add?meal=afternoon_snack', { state });
    await click('Código de barras');
    await screen.findByLabelText('Código de barras');
    type('Código de barras', CODE);
    await click('Buscar');
    await screen.findByRole('textbox', { name: 'Quanto?' });
    expect(screen.getByText('Fonte: Open Food Facts (ODbL), conferido pela equipe.')).toBeTruthy();
    expect(text()).toContain(`Petiscos · Green Field · Código de barras ${CODE}`);
    expect(screen.getByText('Alérgenos não informados')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-020] C01 o alimento do USDA continua com a fonte dele', async () => {
    await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading(/Arroz branco/);
    expect(text()).toContain('USDA FoodData Central');
    expect(text()).not.toContain('Open Food Facts');
  });

  it('[RF-ALI-ALIMENTO-020] C02 A cópia da família mantém a fonte', async () => {
    const h = await renderFoods('/foods/off-00078000000017');
    await click('Adicionar ao catálogo da família');
    await waitFor(() => expect(h.state.family.some((f) => f.name === BAR)).toBe(true));
    const copy = h.state.family.find((f) => f.name === BAR)!;
    cleanup();
    await renderFoods(`/foods/${copy.foodId}`, { state: h.state });
    await heading(BAR);
    expect(screen.getByText(OFF)).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-020] C03 Alérgenos que a fonte não informa, mesmo quando ela conhece a dieta', async () => {
    const state = createFakeFoodsState();
    state.extra = state.extra.map((f) => (f.name === BAR ? { ...f, notForDiets: ['vegan'] } : f));
    await renderFoods('/foods/off-00078000000017', { state });
    await heading(BAR);
    expect(screen.getByText('Alérgenos não informados')).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-020] C03 a cópia sem nenhum selo para mostrar não deixa a linha de selos vazia', async () => {
    const state = createFakeFoodsState();
    state.family = [...state.family, extraFood({ foodId: 'plain-bar', name: 'Plain bar', allergens: [], notForDiets: ['vegan'], dataSource: 'open-food-facts' })];
    await renderFoods('/foods/plain-bar', { state });
    await heading('Plain bar');
    expect(screen.getByText('Alérgenos não informados')).toBeTruthy();
    expect(document.querySelector('.mfp-nutri-chips')).toBeNull(); // only the family's food draws the row
  });

  it('[RF-ALI-ALIMENTO-020] C03 a cópia não ganha selo de dieta que a embalagem não confirma', async () => {
    const state = createFakeFoodsState();
    const branded = extraFood({ foodId: 'wheat-bar', name: 'Wheat bar', allergens: ['wheat'], dataSource: 'open-food-facts' });
    state.family = [...state.family, branded, { ...branded, foodId: 'own-bar', name: 'Own bar', dataSource: undefined }];
    await renderFoods('/foods/own-bar', { state });
    await heading('Own bar');
    expect(text()).toMatch(/vegan/i);
    cleanup();
    await renderFoods('/foods/wheat-bar', { state });
    await heading('Wheat bar');
    expect(text()).toContain('Contém trigo');
    expect(text()).not.toMatch(/vegan/i);
  });
});
