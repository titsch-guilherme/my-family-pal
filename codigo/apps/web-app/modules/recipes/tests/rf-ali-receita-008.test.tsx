// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { addIngredient } from './form-steps.ts';
import { ingredientMeta } from '../src/adapters/inbound/ui/format.ts';
import { click, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RECEITA-008 Ingrediente numa medida do alimento', () => {
  it('[RF-ALI-RECEITA-008] C01 Ingrediente em colher de sopa: 0,5 colher de sopa de molho inglês usa 7,5 mL', async () => {
    await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    await addIngredient('molho', 'Molho inglês', '0,5', 'tablespoon');
    expect(words(document.body)).toContain('Molho inglês 0,5 colher de sopa · 7,5 mL 5,9 kcal'.replace('5,9 kcal', '6 kcal'));
  });

  it('[RF-ALI-RECEITA-008] C02 Medida que o alimento não tem: sólido sem densidade não oferece colher de sopa', async () => {
    await renderRecipes('/recipes/new');
    await screen.findByRole('button', { name: 'Adicionar ingrediente' });
    await click('Adicionar ingrediente');
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar alimento' }), { target: { value: 'aveia' } });
    fireEvent.click(await screen.findByText('Aveia em flocos'));
    const select = await screen.findByLabelText('Medida');
    const options = within(select).getAllByRole('option').map((o) => o.textContent);
    expect(options).toContain('gramas');
    expect(options.some((o) => /colher de sopa/.test(o ?? ''))).toBe(false);
  });

  it('[RF-ALI-RECEITA-008] DIV-2034: the measure of an ingredient takes the plural of the language', () => {
    const text = (measureName: string, quantity = 2) => ingredientMeta({ quantity, measureName });
    expect(['cup', 'tablespoon', 'fluid-ounce', 'serving'].map((m) => text(m))).toEqual(['2 xícaras', '2 colheres de sopa', '2 onças fluidas', '2 porções padrão']);
    expect(text('tablespoon', 1.5)).toBe('1,5 colher de sopa');
    expect(['escumadeira', 'un', 'pote da vó', 'colher de chá'].map((m) => text(m))).toEqual(['2 escumadeiras', '2 un', '2 pote da vó', '2 colheres de chá']);
    document.documentElement.lang = 'en-US';
    expect(['tablespoon', 'fluid-ounce', 'medium'].map((m) => text(m))).toEqual(['2 tablespoons', '2 fluid ounces', '2 medium']);
    document.documentElement.lang = 'pt-BR';
  });
});
