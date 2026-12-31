// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { button, CURRY, renderRecipes, words } from './harness.tsx';
import { createFakeRecipesGateway, createFakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { summaryNote } from '../src/adapters/inbound/ui/recipe-view.tsx';

describe('RF-ALI-RECEITA-002 Ver receita', () => {
  it('[RF-ALI-RECEITA-002] C01 Detalhe: refeições, tempo, porções, ingredientes com quantidades, preparo e valores por porção', async () => {
    await renderRecipes(`/recipes/${CURRY}`);
    await screen.findByRole('heading', { name: 'Frango ao curry com arroz', level: 1 });
    const main = document.body;
    expect(words(main)).toContain('4 porções · 40 min · Para Almoço e jantar');
    expect(words(main)).toContain('620 kcal por porção');
    expect(words(main)).toContain('Arroz branco cru 1 xícara · 185 g 670 kcal');
    expect(words(main)).toContain('Peito de frango 500 g 825 kcal');
    expect(screen.getByText(/Doure a cebola no azeite/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Registrar no diário' })).toBeTruthy();
    (await button('Mais ações')).click();
    expect(await button('Editar')).toBeTruthy();
    expect(await button('Excluir')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-002] C01 Detalhe: a receita que rende uma só diz "1 porção", também na lista (DIV-2473)', async () => {
    const state = createFakeRecipesState();
    const fake = createFakeRecipesGateway(state);
    const one = <T extends { readonly servings: number }>(r: T): T => ({ ...r, servings: 1 });
    await renderRecipes(`/recipes/${CURRY}`, { state, gateway: { getRecipe: async (...args) => one(await fake.getRecipe(...args)) } });
    await screen.findByRole('heading', { name: 'Frango ao curry com arroz', level: 1 });
    expect(words(document.body)).toContain('1 porção · 40 min');
    const curry = { servings: 1, prepMinutes: 40, perServing: { kcal: 620, proteinG: 43, carbsG: 65, fatG: 19 } };
    expect(summaryNote(curry, (m) => `${m} min`)).toBe('1 porção · 40 min · 620 kcal por porção');
  });

  it('[RF-ALI-RECEITA-002] C02 Dependente com conta vinculada: vê a receita sem editar e excluir', async () => {
    await renderRecipes(`/recipes/${CURRY}`, { persona: 'dependent' });
    await screen.findByText('620');
    (await button('Mais ações')).click();
    await button('Marcar como favorita');
    expect(screen.queryByRole('button', { name: 'Editar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Excluir' })).toBeNull();
  });
});
