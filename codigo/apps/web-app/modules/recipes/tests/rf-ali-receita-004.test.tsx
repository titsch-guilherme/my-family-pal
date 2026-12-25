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

  it('[RF-ALI-RECEITA-004] C02 Cardápios existentes: ao editar, o app informa que o cardápio mantém os valores e pode ser gerado de novo', async () => {
    await renderRecipes(`/recipes/${CURRY}/edit`);
    expect(await screen.findByText('Esta receita está no cardápio de 7 a 13 de dezembro. Esse cardápio mantém os valores de quando ela entrou; gere de novo para usar a versão nova.')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-004] C01 Alterar ingrediente: 1.500 g voltam ao campo sem o separador de milhar, que seria lido como 1,5', async () => {
    await renderRecipes(`/recipes/${CURRY}/edit`);
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango/ }));
    fireEvent.change(await screen.findByLabelText('Quanto?'), { target: { value: '1500' } });
    await click('Salvar');
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango.*1\.500 g/ }));
    expect(((await screen.findByLabelText('Quanto?')) as HTMLInputElement).value).toBe('1500');
  });

  it('[RF-ALI-RECEITA-004] C01 Alterar ingrediente: "1.500" digitado em português é 1500 (DEC-2011)', async () => {
    const h = await renderRecipes(`/recipes/${CURRY}/edit`);
    fireEvent.click(await screen.findByRole('button', { name: /Peito de frango/ }));
    fireEvent.change(await screen.findByLabelText('Quanto?'), { target: { value: '1.500' } });
    await click('Salvar');
    await screen.findByRole('button', { name: /Peito de frango.*1\.500 g/ });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateRecipe).toHaveBeenCalled());
    const sent = h.calls.updateRecipe.mock.calls[0]![2] as { ingredients: Array<{ quantity: number }> };
    expect(sent.ingredients.map((i) => i.quantity)).toContain(1500);
  });
});
