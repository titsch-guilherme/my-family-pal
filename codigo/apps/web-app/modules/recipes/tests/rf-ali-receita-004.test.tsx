// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { click, CURRY, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RECEITA-004 Editar receita', () => {
  it('[RF-ALI-RECEITA-004] C01 Alterar ingrediente: trocar a quantidade recalcula os valores por porção', async () => {
    const h = await renderRecipes(`/recipes/${CURRY}/edit`);
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    fireEvent.click(await screen.findByRole('button', { name: /Creme de leite/ }));
    fireEvent.change(await screen.findByLabelText('Quanto?'), { target: { value: '0,5' } });
    await click('Salvar');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    expect(words(document.body)).toContain('Creme de leite 0,5 caixinha · 100 g 200 kcal');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateRecipe).toHaveBeenCalled());
    const sent = h.calls.updateRecipe.mock.calls[0]![2] as { ingredients: Array<{ foodId: string; quantity: number }> };
    expect(sent.ingredients.find((i) => i.foodId === 'alimento-creme-de-leite')!.quantity).toBe(0.5);
    await screen.findByRole('heading', { name: 'Frango ao curry com arroz', level: 1 });
    expect(h.state.recipes.find((r) => r.recipeId === CURRY)!.perServing.kcal).not.toBe(620);
  });
});
