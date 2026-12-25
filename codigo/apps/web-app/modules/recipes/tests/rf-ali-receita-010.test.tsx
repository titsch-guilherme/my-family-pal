// @vitest-environment jsdom
import type { HttpClient, HttpRequest } from '@mfp/web-networking';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakeRecipesGateway, createFakeRecipesState } from '../src/adapters/outbound/fake-recipes-gateway.ts';
import { createHttpRecipesGateway } from '../src/adapters/outbound/http-recipes-gateway.ts';
import { RecipesError } from '../src/domain/recipes-gateway.ts';
import { button, cardTitles, click, renderRecipes, words } from './harness.tsx';

const FEIJAO = '/recipes/app/receita-feijao-caseiro';
const card = (name: string) => screen.getByText(name).closest('a')!;
const pressed = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-pressed');
const checked = () => screen.getAllByRole('radio', { checked: true }).map((r) => r.textContent);

describe('RF-ALI-RECEITA-010 Ver as receitas do app e adicionar à família', () => {
  it('[RF-ALI-RECEITA-010] C01 Ver as receitas do app: rendimento, calorias por porção, refeições e macros, e o filtro da refeição', async () => {
    await renderRecipes('/recipes');
    await screen.findByText('Feijoada');
    await click('Do app');
    await screen.findByText('Feijão caseiro');
    expect(cardTitles()).toEqual(['Arroz branco soltinho', 'Cuscuz de milho com manteiga', 'Feijão caseiro', 'Peito de frango grelhado']);
    expect(words(card('Feijão caseiro'))).toContain('7 porções · 195 kcal por porção');
    expect(words(card('Feijão caseiro'))).toContain('Para Almoço e jantar · P 11 g · C 32 g · G 3 g');
    // The one the family has says so (RN-ALI-RECEITA-012).
    expect(words(card('Arroz branco soltinho'))).toContain('Na família');
    expect(words(card('Feijão caseiro'))).not.toContain('Na família');
    expect(screen.getByText('Receitas prontas do app. Adicione à família para usar no cardápio e editar.')).toBeTruthy();
    // Nothing to create here: that is for the family's own recipes.
    expect(screen.queryByRole('button', { name: 'Adicionar' })).toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: 'Café da manhã' }));
    await waitFor(() => expect(cardTitles()).toEqual(['Cuscuz de milho com manteiga']));
    expect([pressed('Do app'), checked()]).toEqual(['true', ['Café da manhã']]);
  });

  it('[RF-ALI-RECEITA-010] C01 "Todas" e "Favoritas" voltam às receitas da família; a busca vale nas do app', async () => {
    await renderRecipes('/recipes?source=app');
    await screen.findByText('Feijão caseiro');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar receita' }), { target: { value: 'FEIJAO' } });
    await waitFor(() => expect(cardTitles()).toEqual(['Feijão caseiro']));
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar receita' }), { target: { value: '' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Todas' }));
    await screen.findByText('Feijoada');
    expect([pressed('Do app'), checked()]).toEqual(['false', ['Todas']]);
    await click('Do app');
    await screen.findByText('Feijão caseiro');
    fireEvent.click(screen.getByRole('radio', { name: 'Favoritas' }));
    await waitFor(() => expect(cardTitles()).toEqual([]));
    expect(pressed('Do app')).toBe('false');
  });

  it('[RF-ALI-RECEITA-010] C01 a família sem receitas chega às do app pela tela vazia', async () => {
    await renderRecipes('/recipes', { persona: 'emptyFamily' });
    await screen.findByText('Nenhuma receita ainda');
    await click('Ver receitas do app');
    expect(await screen.findByText('Feijão caseiro')).toBeTruthy();
  });

  it('[RF-ALI-RECEITA-010] C02 Ver uma receita do app: ingredientes e valores por porção, sem preparo, endereço nem edição', async () => {
    const { location } = await renderRecipes('/recipes?source=app');
    fireEvent.click(await screen.findByText('Feijão caseiro'));
    await screen.findByRole('heading', { name: 'Feijão caseiro', level: 1 });
    expect(location()).toBe(FEIJAO);
    await screen.findByText('Folha de louro');
    const text = words(document.body);
    expect(text).toContain('195 kcal por porção rende 7');
    expect(text).toContain('7 porções · Para Almoço e jantar');
    expect(text).toContain('Feijão-carioca cru 360 g 1.180 kcal');
    expect(text).toContain('Receita do app. Adicione à família para usar no cardápio e mudar os ingredientes.');
    expect(text).not.toMatch(/Modo de preparo|https?:/);
    expect(screen.queryByRole('button', { name: 'Mais ações' })).toBeNull();
    expect(document.querySelector('a[href^="http"]')).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    await screen.findByText('Peito de frango grelhado');
    expect(pressed('Do app')).toBe('true');
  });

  it('[RF-ALI-RECEITA-010] C03 Adicionar à família: vira receita da família e o botão passa a abri-la', async () => {
    const { state, calls, location } = await renderRecipes(FEIJAO);
    await click('Adicionar à família');
    expect(await screen.findByText('Adicionada à família')).toBeTruthy();
    fireEvent.click(await screen.findByRole('link', { name: 'Ver na família' }));
    await button('Mais ações');
    const copy = state.recipes.find((r) => r.name === 'Feijão caseiro')!;
    expect(location()).toBe(`/recipes/${copy.recipeId}`);
    expect(calls.addAppRecipeToFamily).toHaveBeenCalledTimes(1);
  });

  it('[RF-ALI-RECEITA-010] C03 outro adulto adicionou antes: a tela mostra que a família já tem', async () => {
    const state = createFakeRecipesState();
    const fake = createFakeRecipesGateway(state);
    await renderRecipes(FEIJAO, {
      state,
      gateway: {
        addAppRecipeToFamily: async (familyId, id) => {
          await fake.addAppRecipeToFamily(familyId, id);
          throw new RecipesError('already-in-family');
        },
      },
    });
    await click('Adicionar à família');
    expect(await screen.findByRole('link', { name: 'Ver na família' })).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('[RF-ALI-RECEITA-010] C03 a dependente vê a receita do app, mas não a adiciona', async () => {
    await renderRecipes(FEIJAO, { persona: 'dependent' });
    await screen.findByText('Folha de louro');
    expect(screen.queryByRole('button', { name: 'Adicionar à família' })).toBeNull();
  });

  it('[RF-ALI-RECEITA-010] a receita que o app retirou diz que não foi encontrada', async () => {
    await renderRecipes('/recipes/app/nao-existe');
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar à família' })).toBeNull();
  });

  it('[RF-ALI-RECEITA-010] C03 o serviço recebe o idioma do app, para os nomes da cópia', async () => {
    const sent: HttpRequest[] = [];
    const http: HttpClient = { request: async (r: HttpRequest) => (sent.push(r), ({ data: r.method === 'POST' ? { result: { recipeId: 'R1' } } : { items: [], nextCursor: null } }) as never) };
    const gateway = createHttpRecipesGateway(http);
    await gateway.searchAppRecipes('F1', { text: 'arroz' });
    await gateway.getAppRecipe('F1', 'receita-x');
    expect(await gateway.addAppRecipeToFamily('F1', 'receita-x')).toEqual({ recipeId: 'R1' });
    expect(sent[0]).toMatchObject({ path: expect.stringContaining('SearchBaseRecipes') });
    expect(JSON.stringify(sent[0])).toMatch(/arroz.*pt-BR/);
    expect(JSON.stringify(sent[1])).toMatch(/receita-x.*pt-BR/);
    expect(JSON.stringify(sent[2])).toMatch(/AddRecipeToFamily.*receita-x.*pt-BR/);
  });

  it.each([
    ['[RF-ALI-RECEITA-001] C01 receitas da família', 'searchRecipes'],
    ['[RF-ALI-RECEITA-010] C01 receitas do app', 'searchAppRecipes'],
  ] as const)('%s: a lista que passa de uma página do serviço vem toda', async (_, search) => {
    const sent: HttpRequest[] = [];
    const pages = [{ items: [{ name: 'Arroz branco' }], nextCursor: 'page-2' }, { items: [{ name: 'Feijão caseiro' }], nextCursor: null }];
    const http: HttpClient = { request: async (r: HttpRequest) => (sent.push(r), { data: pages[sent.length - 1] } as never) };
    const found = await createHttpRecipesGateway(http)[search]('F1', { text: 'ar' });
    expect(found.items.map((r) => r.name)).toEqual(['Arroz branco', 'Feijão caseiro']);
    expect(sent).toHaveLength(2);
    expect(JSON.stringify(sent[0])).not.toContain('cursor');
    expect(JSON.stringify(sent[1])).toContain('page-2');
  });
});
