// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { addIngredient } from './form-steps.ts';
import { renderRecipes, type, words } from './harness.tsx';

describe('RF-ALI-RECEITA-006 Macros calculados da receita', () => {
  it('[RF-ALI-RECEITA-006] C01 Cálculo: 400 g de um alimento de 100 kcal por 100 g em 4 porções dá 100 kcal por porção', async () => {
    const h = await renderRecipes('/recipes/new');
    h.state.foods.push({ ...h.state.foods[0]!, foodId: 'alimento-cem', name: 'Cem calorias', per100: { kcal: 100, proteinG: 0, carbsG: 25, fatG: 0 }, measures: [] });
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    type('Rende (porções)', '4');
    await addIngredient('cem', 'Cem calorias', '400', 'gram');
    expect(words(document.body)).toContain('100 kcal por porção calculado dos ingredientes');
  });

  it('[RF-ALI-RECEITA-006] C02 Sem digitação manual: o formulário não tem campo de calorias ou macros', async () => {
    await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    const labels = [...document.querySelectorAll('input, textarea, select')].map((el) => (el.id ? document.querySelector(`label[for="${el.id}"]`)?.textContent : el.closest('label')?.textContent) ?? '');
    expect(labels.length).toBeGreaterThan(3);
    for (const label of labels) expect(label).not.toMatch(/caloria|kcal|carboidrato|proteína|gordura/i);
  });
});
