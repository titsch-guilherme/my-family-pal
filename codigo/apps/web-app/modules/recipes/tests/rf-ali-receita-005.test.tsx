// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { button, click, CURRY, renderRecipes } from './harness.tsx';

describe('RF-ALI-RECEITA-005 Excluir receita', () => {
  it('[RF-ALI-RECEITA-005] C01 Exclusão confirmada: a receita deixa o catálogo', async () => {
    const h = await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByText('620');
    await click('Mais ações');
    await click('Excluir');
    expect(await screen.findByRole('alertdialog', { name: 'Excluir “Frango ao curry com arroz”?' })).toBeTruthy();
    const dialog = await screen.findByRole('alertdialog');
    (dialog.querySelector('.mfp-button--danger') as HTMLButtonElement).click();
    await waitFor(() => expect(h.calls.deleteRecipe).toHaveBeenCalledWith('familia-guilherme', CURRY));
    expect(await screen.findByText('Receita excluída.')).toBeTruthy();
    await waitFor(() => expect(h.location()).toBe('/recipes'));
    expect(h.state.recipes.some((r) => r.recipeId === CURRY)).toBe(false);
    expect(await button('Adicionar')).toBeTruthy();
  });
});
