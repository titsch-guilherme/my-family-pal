// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { listedIngredients, type DishIngredient } from '../src/domain/dish.ts';
import { family, meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

/** "Arroz branco cru 46 g 167 kcal", one text per line of the dish's list. */
const lines = (el: HTMLElement) => [...within(el).getByRole('list', { name: 'Ingredientes' }).querySelectorAll('.mfp-meal-log__ingredient')].map((li) => [...li.children].map((c) => c.textContent).join(' '));

const ingredient = (name: string, kcal: number, options: Partial<DishIngredient> = {}): DishIngredient => ({ foodId: name, name, unit: 'g', flexible: false, recipeAmount: 10, amount: 10, recipeValues: { kcal, proteinG: 0, carbsG: 0, fatG: 0 }, ...options });
const names = (all: readonly DishIngredient[]) => {
  const { list, shown } = listedIngredients(all);
  return [list.slice(0, shown).map((i) => i.name), list.slice(shown).map((i) => i.name)];
};

describe('RF-ALI-DIARIO-018 Ver no diário os ingredientes de cada prato', () => {
  it('[RF-ALI-DIARIO-018] C01 Receita registrada mostra os ingredientes, com o total no prato', async () => {
    await renderFoods('/diary');
    const lunch = await meal('Almoço');
    expect(within(lunch).getByRole('button', { name: /^Frango ao curry com arroz, 1 porção/ }).textContent).toContain('620 kcal');
    expect(lines(lunch)).toEqual(['Peito de frango 125 g 206 kcal', 'Arroz branco cru 46 g 167 kcal', 'Creme de leite 50 g 100 kcal', 'Leite de coco 50 mL 95 kcal']);
  });

  it('[RF-ALI-DIARIO-018] C02 Muitos ingredientes: "Mais 3 ingredientes" abre a lista e "Mostrar menos" fecha', async () => {
    await renderFoods('/diary');
    const lunch = await meal('Almoço');
    const more = within(lunch).getByRole('button', { name: 'Frango ao curry com arroz: Mais 3 ingredientes' });
    expect(more.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(more);
    expect(lines(lunch).slice(4)).toEqual(['Azeite 3 g 29 kcal', 'Cebola 44 g 18 kcal', 'Curry em pó 1,5 g 5 kcal']);
    fireEvent.click(within(lunch).getByRole('button', { name: 'Frango ao curry com arroz: Mostrar menos' }));
    expect(lines(lunch)).toHaveLength(4);
  });

  it('[RF-ALI-DIARIO-018] C02 os flexíveis ficam sempre entre os 4 mostrados, e o que foi tirado não aparece', () => {
    const dish = [ingredient('a', 50), ingredient('b', 40), ingredient('c', 30), ingredient('d', 20), ingredient('flexível', 5, { flexible: true }), ingredient('tirado', 90, { amount: 0 })];
    expect(names(dish)).toEqual([['a', 'b', 'c', 'flexível'], ['d']]);
    expect(names(dish.slice(0, 4))).toEqual([['a', 'b', 'c', 'd'], []]);
    // With more flexible ones than places, they all show.
    const flexible = ['v', 'w', 'x', 'y', 'z'].map((name, i) => ingredient(name, 9 - i, { flexible: true }));
    expect(names([ingredient('a', 50), ...flexible])).toEqual([['v', 'w', 'x', 'y', 'z'], ['a']]);
  });

  it('[RF-ALI-DIARIO-018] C03 Alimento composto: os três ingredientes com a quantidade de cada um', async () => {
    const h = await renderFoods('/diary');
    await h.gateway.createCompositeFood('f', { name: 'Café com leite da casa', servingName: '1 xícara', servings: 1, ingredients: [{ foodId: 'alimento-cafe-coado', measureId: 'milliliter', quantity: 150 }, { foodId: 'alimento-leite-integral', measureId: 'milliliter', quantity: 50 }, { foodId: 'alimento-acucar', measureId: 'gram', quantity: 10 }] });
    await h.gateway.logFood('f', { memberId: 'guilherme', date: '2026-12-12', meal: 'afternoon_snack', items: [{ kind: 'food', foodId: family(h.state, 'Café com leite da casa')!.foodId, quantity: 1 }] });
    cleanup();
    await renderFoods('/diary', { state: h.state });
    const snack = await meal('Lanche da tarde');
    expect(within(snack).getByRole('button', { name: /^Café com leite da casa, 1 xícara/ }).textContent).toContain('73 kcal');
    expect(lines(snack)).toEqual(['Açúcar 10 g 39 kcal', 'Leite integral 50 mL 31 kcal', 'Café coado 150 mL 3 kcal']);
  });

  it('[RF-ALI-DIARIO-018] C04 Alimento simples: só o alimento, como antes', async () => {
    await renderFoods('/diary');
    expect(within(await meal('Café da manhã')).queryByRole('list', { name: 'Ingredientes' })).toBeNull();
  });

  it('[RF-ALI-DIARIO-018] C06 Registro de antes da mudança: só a porção, sem lista', async () => {
    const h = await renderFoods('/diary');
    await meal('Almoço');
    cleanup();
    h.state.diary.entries = h.state.diary.entries.map(({ ingredients: _none, ...e }) => e);
    await renderFoods('/diary', { state: h.state });
    const lunch = await meal('Almoço');
    expect(within(lunch).getByRole('button', { name: /^Frango ao curry com arroz/ })).toBeTruthy();
    expect(within(lunch).queryByRole('list', { name: 'Ingredientes' })).toBeNull();
  });

  it('[RF-ALI-DIARIO-018] C01 o detalhe da refeição mostra a mesma lista', async () => {
    await renderFoods('/diary/meal/lunch');
    await screen.findByRole('heading', { name: 'Almoço', level: 1 });
    await screen.findByRole('list', { name: 'Ingredientes' });
    expect(lines(document.body)[0]).toBe('Peito de frango 125 g 206 kcal');
  });

  it('[RF-ALI-DIARIO-018] C07 desfazer a remoção traz o prato como estava, sem o que foi tirado', async () => {
    const h = await renderFoods('/diary');
    h.state.diary.entries = h.state.diary.entries.map((e) => (e.entryId === 'registro-005' ? { ...e, ingredients: e.ingredients!.map((i) => (i.name === 'Creme de leite' ? { ...i, amount: 0 } : i)) } : e));
    cleanup();
    const again = await renderFoods('/diary', { state: h.state });
    fireEvent.click(within(await meal('Almoço')).getByRole('button', { name: /^Frango ao curry com arroz, / }));
    fireEvent.click(await screen.findByRole('button', { name: 'Remover' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Desfazer' }));
    await waitFor(() => expect(again.calls.logFood).toHaveBeenCalled());
    expect(again.calls.logFood.mock.calls[0]![1].items).toEqual([{ kind: 'recipe', recipeId: 'receita-frango-ao-curry-com-arroz', quantity: 1, ingredientAmounts: [{ foodId: 'alimento-creme-de-leite', amount: 0 }] }]);
    await waitFor(async () => expect(lines(await meal('Almoço')).join()).not.toContain('Creme de leite'));
  });
});
