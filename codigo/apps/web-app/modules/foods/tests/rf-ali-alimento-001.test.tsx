// @vitest-environment jsdom
import { cleanup, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { extraFood, groupItems, renderFoods, type } from './harness.tsx';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-001 Buscar alimento por nome', () => {
  it('[RF-ALI-ALIMENTO-001] C01 Busca encontra itens do catálogo base e da família', async () => {
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'grego-da-casa', name: 'Iogurte grego da casa', per100: { kcal: 97, proteinG: 9, carbsG: 4, fatG: 5 } }));
    await renderFoods('/foods', { state });
    await screen.findByText('Da família (4)');
    type('Buscar alimento', 'iogurte');
    await screen.findByText('Da família (2)');
    expect(groupItems('Da família (2)')).toEqual(['Iogurte de morango da Lia', 'Iogurte grego da casa']);
    expect(groupItems('Catálogo base')).toContain('Iogurte natural integral');
    // Family group comes before the base group.
    const labels = [...document.querySelectorAll('.mfp-nutri-group')].map((el) => el.textContent);
    expect(labels).toEqual(['Da família (2)', 'Catálogo base']);
  });

  it('[RF-ALI-ALIMENTO-001] C01 No Adicionar alimento, os favoritos do membro vêm primeiro em cada grupo (DEC-742)', async () => {
    await renderFoods('/diary/add?meal=afternoon_snack');
    await screen.findByRole('tab', { name: 'Recentes' });
    type('Buscar alimento ou receita', 'iogurte');
    // The favorite first, then the order of the search, by name.
    await waitFor(() => expect(groupItems('Catálogo base')).toEqual(['Iogurte natural integral', 'Iogurte desnatado', 'Iogurte grego natural']));
  });

  it('[RF-ALI-ALIMENTO-001] C02 Busca sem resultado', async () => {
    await renderFoods('/foods');
    await screen.findByText('Da família (3)');
    type('Buscar alimento', 'xyzw');
    expect(await screen.findByRole('heading', { name: 'Nada encontrado para “xyzw”' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cadastrar alimento' })).toBeTruthy();
  });

  it('[RF-ALI-ALIMENTO-001] C03 Busca curta demais', async () => {
    const h = await renderFoods('/foods');
    await screen.findByText('Da família (3)');
    type('Buscar alimento', 'i');
    await waitFor(() => expect(screen.getByText('Da família (3)')).toBeTruthy());
    // Only the catalog listing ran: no call carried the 1-character text.
    expect(h.calls.searchFoods.mock.calls.every((c) => (c[1] as { text?: string }).text === undefined)).toBe(true);
  });
});

describe('RF-ALI-ALIMENTO-001 paginação da lista (QRY-SearchFoods, 25 por página)', () => {
  it('[RF-ALI-ALIMENTO-001] lista: alimentos da família em ordem de nome, com o selo Favorito do membro (DEC-740)', async () => {
    await renderFoods('/foods', {
      gateway: {
        listRecentAndFavoriteItems: async () => ({
          recent: [],
          favorites: [{ itemKind: 'food', itemId: 'alimento-granola-caseira', name: 'Granola caseira', lastQuantity: 3, measureName: 'colheres de sopa', values: { kcal: 130, proteinG: 3, carbsG: 20, fatG: 4 } }],
        }),
      },
    });
    await waitFor(() => expect(groupItems(/^Da família/)).toEqual(['Granola caseira', 'Iogurte de morango da Lia', 'Pão de queijo da vó']));
    const granola = screen.getByText('Granola caseira').closest('.mfp-food-item') as HTMLElement;
    await waitFor(() => expect(granola.textContent).toContain('Favorito'));
    expect((screen.getByText('Pão de queijo da vó').closest('.mfp-food-item') as HTMLElement).textContent).not.toContain('Favorito');
  });

  it('família com 30 alimentos: "Carregar mais" traz o 26º em diante', async () => {
    const state = createFakeFoodsState();
    state.family = Array.from({ length: 30 }, (_, i) => extraFood({ foodId: `f-${i}`, name: `Alimento ${String(i + 1).padStart(2, '0')}` }));
    await renderFoods('/foods', { state });
    await screen.findByText('Da família (25)');
    expect(screen.queryByText('Alimento 26')).toBeNull();
    (await screen.findByRole('button', { name: 'Carregar mais' })).click();
    expect(await screen.findByText('Alimento 26')).toBeTruthy();
    await screen.findByText('Da família (30)');
  });
});

describe('RF-ALI-ALIMENTO-001 erro da busca (DIV-326)', () => {
  it('[RF-ALI-ALIMENTO-001] um erro da busca aparece no lugar da lista e a busca fica à mão', async () => {
    const failed = { current: true };
    const state = createFakeFoodsState();
    const fake = createFakeFoodsGateway(state);
    await renderFoods('/foods', { state, gateway: { searchFoods: (familyId, params, call) => (failed.current ? Promise.reject(new Error('offline')) : fake.searchFoods(familyId, params, call)) } });
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('Não foi possível carregar')).toBeTruthy();
    expect(screen.getByRole('searchbox', { name: 'Buscar alimento' })).toBeTruthy();
    failed.current = false;
    type('Buscar alimento', 'pão');
    expect(await screen.findByText('Pão de queijo da vó')).toBeTruthy();
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
