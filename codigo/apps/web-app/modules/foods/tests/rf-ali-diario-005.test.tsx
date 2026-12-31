// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import type { FoodsGateway } from '../src/domain/foods-gateway.ts';
import { renderFoods, type, words } from './harness.tsx';

afterEach(cleanup);

const CURRY = 'receita-frango-ao-curry-com-arroz';

describe('RF-ALI-DIARIO-005 Registrar uma receita da família', () => {
  it('[RF-ALI-DIARIO-005] C01 Registrar porções de uma receita', async () => {
    const h = await renderFoods(`/diary/add?meal=lunch&recipe=${CURRY}`);
    const sheet = await screen.findByRole('textbox', { name: 'Quanto?' }).then(() => document.body);
    expect(within(sheet).getByText('Frango ao curry com arroz')).toBeTruthy();
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '1,5' } });
    expect(within(sheet).getByText('930')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    // Guilherme avoids lactose: the recipe asks for confirmation first (RF-ALI-RESTRICAO-005).
    const confirm = await screen.findByRole('alertdialog');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ meal: 'lunch', items: [{ kind: 'recipe', recipeId: CURRY, quantity: 1.5 }] });
  });

  it('[RF-ALI-DIARIO-005] C02 Receita na lista de busca, com adição rápida', async () => {
    const h = await renderFoods('/diary/add?meal=lunch');
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'frango');
    const item = (await screen.findByText('Frango ao curry com arroz', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    expect(words(item)).toContain('Receita');
    expect(words(item)).toContain('1 porção · 620 kcal');
    fireEvent.click(within(item).getByRole('button', { name: /Escolher/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Registrar 1 item' }));
    // One item keeps the warning of one item (RN-ALI-DIARIO-012).
    const confirm = await screen.findByRole('alertdialog', { name: 'Contém leite: atenção à intolerância à lactose de Guilherme' });
    expect(confirm.textContent).toContain('Frango ao curry com arroz está marcado com leite. O aviso não impede: registrar mesmo assim?');
    fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ items: [{ kind: 'recipe', recipeId: CURRY, quantity: 1 }] });
  });

  // DIV-2368: an item of "Recentes" brings no allergens, and a read still on its way or failed is not "no restriction".
  describe('receita com restrição escolhida em "Recentes"', () => {
    const recent = {
      listRecentAndFavoriteItems: async () => ({
        recent: [{ itemKind: 'recipe' as const, itemId: CURRY, name: 'Frango ao curry com arroz', lastQuantity: 1, measureName: 'serving', values: { kcal: 620, proteinG: 43, carbsG: 65, fatG: 19 } }],
        favorites: [],
      }),
    };
    const open = async (gateway: Partial<FoodsGateway> = {}) => {
      const h = await renderFoods('/diary/add?meal=lunch', { gateway: { ...recent, ...gateway } });
      fireEvent.click(await screen.findByText('Frango ao curry com arroz', { selector: '.mfp-food-item__name' }));
      await screen.findByLabelText('Quanto?');
      return h;
    };
    const fake = () => createFakeFoodsGateway(createFakeFoodsState());
    const log = () => fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));

    it('[RF-ALI-DIARIO-005] C01 pergunta antes de registrar, mesmo com os detalhes da receita ainda chegando', async () => {
      let arrive = () => {};
      const waiting = new Promise<void>((resolve) => (arrive = resolve));
      const h = await open({ getRecipe: async (...args) => waiting.then(() => fake().getRecipe(...args)) });
      log();
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(h.calls.logFood).not.toHaveBeenCalled();
      arrive();
      const confirm = await screen.findByRole('alertdialog', { name: 'Contém leite: atenção à intolerância à lactose de Guilherme' });
      expect(h.calls.logFood).not.toHaveBeenCalled();
      fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
      await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    });

    it('[RF-ALI-DIARIO-005] C01 receita que não combina com a restrição nem com a dieta: cada motivo da pergunta termina com ponto (DIV-2587)', async () => {
      const h = await open({
        getRecipe: async (...args) => ({ ...(await fake().getRecipe(...args)), allergens: ['milk'], notForDiets: ['vegetarian'] }),
        getDietaryRestrictions: async () => ({ diet: 'vegetarian', restrictions: ['lactose-intolerance'], excludedAllergens: ['milk'] }),
      });
      await screen.findByText('Não combina com a dieta vegetariana de Guilherme');
      log();
      await screen.findByRole('alertdialog', { name: 'Contém leite: atenção à intolerância à lactose de Guilherme. Não combina com a dieta vegetariana de Guilherme.' });
      expect(h.calls.logFood).not.toHaveBeenCalled();
    });

    it('[RF-ALI-DIARIO-005] C01 receita que não combina com a dieta: avisa na tela e pergunta antes (RN-ALI-DIARIO-012)', async () => {
      const h = await open({
        getRecipe: async (...args) => ({ ...(await fake().getRecipe(...args)), allergens: [], notForDiets: ['vegetarian'] }),
        getDietaryRestrictions: async () => ({ diet: 'vegetarian', restrictions: [], excludedAllergens: [] }),
      });
      expect(await screen.findByText('Não combina com a dieta vegetariana de Guilherme')).toBeTruthy();
      log();
      const confirm = await screen.findByRole('alertdialog', { name: 'Não combina com a dieta vegetariana de Guilherme' });
      expect(h.calls.logFood).not.toHaveBeenCalled();
      fireEvent.click(within(confirm).getByRole('button', { name: 'Registrar' }));
      await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
    });

    it('[RF-ALI-DIARIO-005] C01 quantidade apagada enquanto a receita chega: não registra a antiga', async () => {
      let arrive = () => {};
      const waiting = new Promise<void>((resolve) => (arrive = resolve));
      const h = await open({
        getRecipe: async (...args) => waiting.then(() => fake().getRecipe(...args)),
        getDietaryRestrictions: async () => ({ diet: null, restrictions: [], excludedAllergens: [] }),
      });
      log();
      type('Quanto?', '');
      arrive();
      await waitFor(() => expect(h.client.isFetching()).toBe(0));
      expect(h.calls.logFood).not.toHaveBeenCalled();
      type('Quanto?', '2');
      expect(h.calls.logFood).not.toHaveBeenCalled();
      log();
      await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
      expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ items: [{ recipeId: CURRY, quantity: 2 }] });
    });

    it.each(['getRecipe', 'getDietaryRestrictions'] as const)('[RF-ALI-DIARIO-005] C01 sem %s, não registra e avisa; quando a leitura volta, pergunta', async (read) => {
      let down = true;
      const real = fake()[read] as (...args: unknown[]) => Promise<never>;
      const h = await open({ [read]: async (...args: unknown[]) => {
        if (down) throw new Error('unavailable');
        return real(...args);
      } });
      log();
      expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar');
      expect(h.calls.logFood).not.toHaveBeenCalled();
      down = false;
      log();
      expect(await screen.findByRole('alertdialog')).toBeTruthy();
      expect(screen.queryByText('Não foi possível carregar')).toBeNull();
      expect(h.calls.logFood).not.toHaveBeenCalled();
    });
  });
});
