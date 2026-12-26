// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { addIngredient } from './form-steps.ts';
import { click, CURRY, renderRecipes, words } from './harness.tsx';

const RICE = 'alimento-arroz-branco-cru';
const NOTE = 'O cardápio ajusta os flexíveis à meta de cada pessoa. Aqui estão as quantidades da receita.';
const checkbox = () => screen.getByRole<HTMLInputElement>('checkbox', { name: /Quantidade flexível/ });

const openIngredient = async (name: RegExp) => {
  fireEvent.click(await screen.findByRole('button', { name }));
  await screen.findByLabelText('Quanto?');
};
const saveIngredientAndRecipe = async () => {
  await click('Salvar');
  await screen.findByRole('button', { name: 'Adicionar ingrediente' });
  await click('Salvar');
  await screen.findByRole('heading', { name: 'Frango ao curry com arroz', level: 1 });
};
const badges = () => screen.getAllByText('Flexível').map((badge) => within(badge.closest('li')!).getByRole('button').querySelector('.mfp-list-item__title')!.textContent);

describe('RF-ALI-RECEITA-012 Marcar um ingrediente como flexível', () => {
  it('[RF-ALI-RECEITA-012] C01 Marcar como flexível: a receita mostra o selo e envia a marca', async () => {
    const h = await renderRecipes(`/recipes/${CURRY}/edit`);
    await openIngredient(/Arroz branco cru/);
    fireEvent.click(checkbox());
    await saveIngredientAndRecipe();
    const sent = h.calls.updateRecipe.mock.calls[0]![2] as { ingredients: Array<{ foodId: string; quantity: number; flexible: boolean }> };
    expect(sent.ingredients.filter((i) => i.flexible)).toEqual([{ foodId: RICE, measureId: 'medida-xicara-arroz', quantity: 1, flexible: true }]);
    expect(badges()).toEqual(['Arroz branco cru']);
    expect(screen.getByText(NOTE)).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-012] C02 Ingrediente novo vem fixo', async () => {
    const h = await renderRecipes(`/recipes/${CURRY}/edit`);
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    await click('Adicionar ingrediente');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar alimento' }), { target: { value: 'ovo' } });
    fireEvent.click(await screen.findByText('Ovo'));
    await screen.findByLabelText('Quanto?');
    expect(checkbox().checked).toBe(false);
    expect(words(checkbox().closest('label')!)).toBe('Quantidade flexível O cardápio pode aumentar ou diminuir este ingrediente para chegar à meta de cada pessoa. Os outros ficam como na receita.');
    await click('Voltar');
    await click('Voltar');
    await addIngredient('ovo', 'Ovo', '1');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateRecipe).toHaveBeenCalled());
    const sent = h.calls.updateRecipe.mock.calls[0]![2] as { ingredients: Array<{ flexible: boolean }> };
    expect(sent.ingredients.map((i) => i.flexible)).toEqual(sent.ingredients.map(() => false));
  });

  it('[RF-ALI-RECEITA-012] C03 Desmarcar: o selo some', async () => {
    await renderRecipes(`/recipes/${CURRY}/edit`, { persona: 'flexible' });
    await openIngredient(/Arroz branco cru/);
    expect(checkbox().checked).toBe(true);
    fireEvent.click(checkbox());
    await saveIngredientAndRecipe();
    expect(badges()).toEqual(['Peito de frango']);
  });

  it('[RF-ALI-RECEITA-012] C04 Ingrediente sem calorias não oferece a opção', async () => {
    const state = createFakeRecipesState();
    state.foods.push({ ...state.foods[0]!, foodId: 'alimento-sal', name: 'Sal', per100: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 } });
    await renderRecipes('/recipes/new', { state });
    await click('Adicionar ingrediente');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar alimento' }), { target: { value: 'sal' } });
    fireEvent.click(await screen.findByText('Sal'));
    await screen.findByLabelText('Quanto?');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('[RN-ALI-RECEITA-014] receita sem ingrediente flexível fica como antes', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByText('Peito de frango');
    expect(screen.queryByText('Flexível')).toBeNull();
    expect(screen.queryByText(NOTE)).toBeNull();
  });
});
