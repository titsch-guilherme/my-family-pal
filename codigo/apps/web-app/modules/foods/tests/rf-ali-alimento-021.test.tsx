// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { measureLabel } from '../src/adapters/inbound/ui/diary/diary-format.ts';
import { button, click, family, formReady, heading, renderFoods, type, words } from './harness.tsx';

afterEach(cleanup);

const field = () => screen.getByLabelText('Rende (porções)') as HTMLInputElement;
const save = () => fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
const add = async (food: string, quantity: string) => {
  await click('Adicionar ingrediente');
  type('Buscar alimento', food);
  await click(new RegExp(`^${food}`));
  await button('Adicionar');
  type('Quanto?', quantity);
  await click('Adicionar');
  await formReady();
};
/** A pot of 1,000 g: 500 mL of coffee, 400 mL of milk and 100 g of sugar. */
const pot = async () => {
  type('Nome', 'Café da panela');
  fireEvent.click(screen.getByRole('radio', { name: 'Pelos ingredientes' }));
  await add('Café coado', '500');
  await add('Leite integral', '400');
  await add('Açúcar', '100');
  type('Nome da porção', '1 porção');
};
const INGREDIENTS = [
  { foodId: 'alimento-cafe-coado', measureId: 'milliliter', quantity: 500 },
  { foodId: 'alimento-leite-integral', measureId: 'milliliter', quantity: 400 },
  { foodId: 'alimento-acucar', measureId: 'gram', quantity: 100 },
];
const POT = { name: 'Café da panela', servingName: '1 porção', ingredients: INGREDIENTS };
const kcal = () => Number(/([\d.]+) kcal/.exec(words(screen.getByRole('region', { name: 'Calorias' })))![1]!.replace('.', ''));

describe('RF-ALI-ALIMENTO-021 Dividir o alimento composto em porções', () => {
  it('[RF-ALI-ALIMENTO-021] C01 Panela dividida em porções', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    await pot();
    const whole = kcal();
    fireEvent.change(field(), { target: { value: '5' } });
    expect(Math.abs(kcal() - whole / 5)).toBeLessThanOrEqual(0.6);
    expect(words(screen.getByRole('region', { name: 'Calorias' }))).toMatch(/^1 porção \(200 g\)/);
    expect(screen.getByText('Cada porção é a soma dos ingredientes (1.000 g) dividida por 5: 200 g.')).toBeTruthy();
    save();
    await waitFor(() => expect(h.calls.createCompositeFood).toHaveBeenCalledWith(expect.any(String), { ...POT, servings: 5 }));
    // "1 porção" is the default measure of the food on the list.
    expect(await screen.findByText(/1 porção.*200 g/)).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-021] C02 Registrar uma porção no diário: a busca traz a porção, não a panela', async () => {
    const h = await renderFoods('/foods');
    await h.gateway.createCompositeFood('f', { ...POT, servings: 5 });
    cleanup();
    await renderFoods('/diary/add', { state: h.state });
    fireEvent.change(await screen.findByLabelText('Buscar alimento ou receita'), { target: { value: 'café da pan' } });
    // The pot has 645 kcal.
    expect(await screen.findByText(/1 porção.*200 g.*129 kcal/)).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-021] C03 Uma porção quando nada é informado', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    await pot();
    expect(field().value).toBe('1');
    expect(screen.getByText('A porção é a soma dos ingredientes: 1.000 g.')).toBeTruthy();
    save();
    await waitFor(() => expect(h.calls.createCompositeFood).toHaveBeenCalledWith(expect.any(String), { ...POT, servings: 1 }));
  });

  it('[RF-ALI-ALIMENTO-021] C04 Mudar as porções de um alimento que já existe', async () => {
    const h = await renderFoods('/foods/new');
    await h.gateway.createCompositeFood('f', { ...POT, servings: 1 });
    const { foodId } = family(h.state, POT.name)!;
    cleanup();
    const again = await renderFoods(`/foods/${foodId}/edit`, { state: h.state });
    await formReady();
    expect(field().value).toBe('1');
    fireEvent.change(field(), { target: { value: '5' } });
    save();
    await heading(POT.name);
    expect(again.calls.updateCompositeFood).toHaveBeenCalledWith(expect.any(String), foodId, { ...POT, servings: 5 });
    expect(await screen.findByText('1 porção · 200 g')).toBeTruthy();
    cleanup();
    await renderFoods(`/foods/${foodId}/edit`, { state: h.state });
    await formReady();
    expect(field().value).toBe('5');
  });

  it('[RF-ALI-ALIMENTO-021] C05 Número de porções inválido', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    await pot();
    for (const wrong of ['0', '51', '2,5', '']) {
      fireEvent.change(field(), { target: { value: wrong } });
      save();
      expect(await screen.findByText('Informe de 1 a 50 porções.')).toBeTruthy();
      expect(document.activeElement).toBe(field());
      expect(screen.queryByRole('region', { name: 'Calorias' })).toBeNull();
      fireEvent.change(field(), { target: { value: '50' } });
      expect(screen.queryByText('Informe de 1 a 50 porções.')).toBeNull();
    }
    expect(h.calls.createCompositeFood).not.toHaveBeenCalled();
  });

  it('[RF-ALI-ALIMENTO-021] DIV-2032: a measure written as a known one takes the plural from 2 on', () => {
    for (const name of ['colher de chá', 'teaspoon']) {
      expect(measureLabel(name, 1.5)).toBe('colher de chá');
      expect(measureLabel(name, 2)).toBe('colheres de chá');
    }
    expect(measureLabel('cup', 2)).toBe('xícaras');
    // Grams and millilitres are symbols, and a name the family made up stays as written.
    expect(measureLabel('gram', 200)).toBe('g');
    expect(measureLabel('pote da vó', 2)).toBe('pote da vó');
    // A whole word takes the plural and an abbreviation does not (DIV-2035).
    expect(['escumadeira', 'un', 'pct'].map((m) => measureLabel(m, 2))).toEqual(['escumadeiras', 'un', 'pct']);
  });
});
