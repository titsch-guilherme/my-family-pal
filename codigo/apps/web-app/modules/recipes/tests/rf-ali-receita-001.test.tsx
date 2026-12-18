// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeRecipesGateway, createFakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { button, cardTitles, CURRY, renderRecipes, words } from './harness.tsx';

describe('RF-ALI-RECEITA-001 Listar e buscar receitas da família', () => {
  it('[RF-ALI-RECEITA-001] C01 Lista com filtro: o chip mostra só as receitas da refeição, com refeições, tempo, porções e macros por porção', async () => {
    await renderRecipes('/recipes');
    await screen.findByText('Frango ao curry com arroz');
    expect(cardTitles()).toEqual(['Feijoada', 'Frango ao curry com arroz', 'Omelete de legumes', 'Salada de grão-de-bico']);
    fireEvent.click(await screen.findByRole('radio', { name: 'Café da manhã' }));
    await waitFor(() => expect(cardTitles()).toEqual(['Omelete de legumes']));
    const card = screen.getByText('Omelete de legumes').closest('a')!;
    expect(words(card)).toContain('2 porções · 15 min · 410 kcal por porção');
    expect(words(card)).toContain('Para Café da manhã · P 27 g · C 6 g · G 31 g');
  });

  it('[RF-ALI-RECEITA-001] C02 Busca por nome: sem diferenciar acentos e maiúsculas', async () => {
    await renderRecipes('/recipes');
    await screen.findByText('Feijoada');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar receita' }), { target: { value: 'GRAO' } });
    await waitFor(() => expect(cardTitles()).toEqual(['Salada de grão-de-bico']));
  });

  it('[RF-ALI-RECEITA-001] C03 Catálogo vazio: "Nenhuma receita ainda" e o botão para criar (adultos)', async () => {
    await renderRecipes('/recipes', { persona: 'emptyFamily' });
    expect(await screen.findByText('Nenhuma receita ainda')).toBeTruthy();
    expect(await button('Criar receita')).toBeTruthy();
  });
});

describe('RF-APP-DADOS-006 Voltar de uma criação atualiza a tela de origem', () => {
  it('[RF-APP-DADOS-006] C05 Criação feita por outro caminho: a receita criada fora da lista aparece quando a lista abre', async () => {
    const { state } = await renderRecipes('/recipes');
    await screen.findByText('Feijoada');
    cleanup();
    // The assistant (not this screen) created the recipe through the same service.
    const [curry] = state.recipes.filter((r) => r.recipeId === CURRY);
    await createFakeRecipesGateway(state).createRecipe('f-1', { name: 'Sopa de abóbora', servings: 4, meals: ['dinner'], ingredients: curry!.ingredients.flatMap(({ foodId, measureId, quantity }) => (measureId ? [{ foodId, measureId, quantity }] : [])) });
    await renderRecipes('/recipes', { state });
    expect(await screen.findByText('Sopa de abóbora')).toBeTruthy();
  });
});

describe('RF-ALI-RECEITA-001 erro da busca (DIV-326)', () => {
  it('[RF-ALI-RECEITA-001] um erro da busca aparece no lugar da lista e a busca fica à mão', async () => {
    const failed = { current: true };
    const state = createFakeRecipesState();
    const fake = createFakeRecipesGateway(state);
    await renderRecipes('/recipes', { state, gateway: { searchRecipes: (familyId, params, call) => (failed.current ? Promise.reject(new Error('offline')) : fake.searchRecipes(familyId, params, call)) } });
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Não foi possível carregar')).toBeTruthy();
    const field = screen.getByRole('searchbox', { name: 'Buscar receita' });
    failed.current = false;
    fireEvent.change(field, { target: { value: 'curry' } });
    expect(await screen.findByText('Frango ao curry com arroz')).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });
});
