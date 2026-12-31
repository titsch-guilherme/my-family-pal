// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsGateway, createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { FoodsError, type FoodsGateway } from '../src/domain/foods-gateway.ts';
import { click, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

const choose = async (name: string) => fireEvent.click(await screen.findByRole('button', { name: `Escolher ${name}` }));

describe('RF-ALI-DIARIO-017 Adicionar vários alimentos de uma vez', () => {
  it('[RF-ALI-DIARIO-017] C01 Juntar e registrar', async () => {
    const h = await renderFoods('/diary/add?meal=breakfast');
    await choose('Pão italiano');
    await choose('Banana');
    fireEvent.click(await screen.findByRole('tab', { name: 'Escolhidos (2)' }));
    expect(await screen.findByText(/^Escolhidos: 2 itens/)).toBeTruthy();
    await click('Registrar 2 itens');
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    const input = h.calls.logFood.mock.calls[0]![1];
    expect(input.meal).toBe('breakfast');
    expect(input.items.map((i: { foodId: string }) => i.foodId)).toEqual(['alimento-pao-italiano', 'alimento-banana']);
    expect(await screen.findByText('2 itens registrados no café da manhã.')).toBeTruthy();
    // Prototype `registrado`: the person stays on Adicionar alimento; "Ver diário" goes back to the diary.
    expect(screen.getByRole('heading', { name: 'Adicionar alimento', level: 1 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ver diário' }));
    expect(await screen.findByRole('heading', { name: 'Diário', level: 1 })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-017] C02 Desistir', async () => {
    const h = await renderFoods('/diary/add');
    await choose('Pão italiano');
    await choose('Banana');
    await click('Voltar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Descartar 2 itens escolhidos?' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }));
    expect(await screen.findByRole('heading', { name: 'Diário', level: 1 })).toBeTruthy();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  // DIV-2475: with one item, the button, the summary and the exit question are in the singular.
  it('[RF-ALI-DIARIO-017] C01 Juntar e registrar: com um item só, o resumo e o botão ficam no singular', async () => {
    await renderFoods('/diary/add?meal=breakfast');
    await choose('Banana');
    fireEvent.click(await screen.findByRole('tab', { name: 'Escolhidos (1)' }));
    expect(await screen.findByText(/^Escolhido: 1 item · \d+ kcal\. A quantidade e a medida podem ser ajustadas antes de registrar\.$/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Registrar 1 item' })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: 'Recentes' }));
    await choose('Pão italiano');
    expect(await screen.findByRole('button', { name: 'Registrar 2 itens' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-017] C02 Desistir com um item só: a pergunta fica no singular', async () => {
    const h = await renderFoods('/diary/add');
    await choose('Banana');
    await click('Voltar');
    const dialog = await screen.findByRole('alertdialog', { name: 'Descartar 1 item escolhido?' });
    expect(dialog.textContent).toContain('Banana ainda não foi registrado.');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Descartar' }));
    expect(await screen.findByRole('heading', { name: 'Diário', level: 1 })).toBeTruthy();
    expect(h.calls.logFood).not.toHaveBeenCalled();
  });

  // DIV-2472, DEC-2544: one warning for everything about to be logged.
  describe('itens com restrição', () => {
    const YOGURT = 'Iogurte natural integral';
    const CURRY = 'Frango ao curry com arroz';
    const REASON = 'Contém leite: atenção à intolerância à lactose de Guilherme';
    const fake = () => createFakeFoodsGateway(createFakeFoodsState());
    /** Yogurt and curry, both with milk, and granola, without a conflict. */
    const chooseThree = async (gateway: Partial<FoodsGateway> = {}) => {
      const h = await renderFoods('/diary/add?meal=afternoon_snack', { gateway });
      fireEvent.click(await screen.findByRole('tab', { name: 'Favoritos' }));
      await choose(YOGURT);
      await choose('Granola');
      type('Buscar alimento ou receita', 'curry');
      await choose(CURRY);
      return h;
    };
    const ids = (h: Awaited<ReturnType<typeof renderFoods>>) => h.calls.logFood.mock.calls[0]![1].items.map((i: { foodId?: string; recipeId?: string }) => i.foodId ?? i.recipeId);

    it('[RF-ALI-DIARIO-017] C03 Itens com restrição: um aviso só, com os dois em conflito; "Registrar" grava os três', async () => {
      const h = await chooseThree();
      await click('Registrar 3 itens');
      const warning = await screen.findByRole('alertdialog', { name: 'Atenção a 2 itens' });
      expect(within(warning).getAllByRole('listitem').map((i) => i.textContent)).toEqual([`${YOGURT}${REASON}`, `${CURRY}${REASON}`]);
      expect(warning.textContent).toContain('O aviso não impede: registrar os 3 itens mesmo assim?');
      // The list scrolls by itself: a stop of the Tab key, while the focus starts on "Cancelar".
      expect(within(warning).getByRole('list').tabIndex).toBe(0);
      expect(document.activeElement?.textContent).toBe('Cancelar');
      expect(h.calls.logFood).not.toHaveBeenCalled();
      fireEvent.click(within(warning).getByRole('button', { name: 'Registrar' }));
      expect(await screen.findByText('3 itens registrados no lanche da tarde.')).toBeTruthy();
      expect(h.calls.logFood).toHaveBeenCalledTimes(1);
      expect(ids(h)).toEqual(['alimento-iogurte-natural-integral', 'alimento-granola', 'receita-frango-ao-curry-com-arroz']);
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });

    it('[RF-ALI-DIARIO-017] C03 alérgeno e dieta do mesmo item: um motivo por linha, com "Atenção a 1 item"', async () => {
      const h = await chooseThree({
        getDietaryRestrictions: async () => ({ diet: 'vegetarian', restrictions: ['lactose-intolerance'], excludedAllergens: ['milk'] }),
        getFood: async (...args) => ({ ...(await fake().getFood(...args)), allergens: [], notForDiets: [] }),
        getRecipe: async (...args) => ({ ...(await fake().getRecipe(...args)), notForDiets: ['vegetarian', 'vegan'] }),
      });
      await click('Registrar 3 itens');
      const warning = await screen.findByRole('alertdialog', { name: 'Atenção a 1 item' });
      expect(within(warning).getAllByRole('listitem')).toHaveLength(1);
      expect(within(warning).getByText(REASON)).toBeTruthy();
      expect(within(warning).getByText('Não combina com a dieta vegetariana de Guilherme')).toBeTruthy();
      expect(h.calls.logFood).not.toHaveBeenCalled();
    });

    it('[RF-ALI-DIARIO-017] C04 Cancelar o aviso: nada registrado, e os três seguem escolhidos com as mesmas quantidades', async () => {
      const h = await chooseThree();
      type('Buscar alimento ou receita', '');
      fireEvent.click(screen.getByRole('tab', { name: 'Escolhidos (3)' }));
      const lines = () => [...document.querySelectorAll('.mfp-food-item')].map((e) => e.textContent);
      const before = lines();
      expect(before).toHaveLength(3);
      await click('Registrar 3 itens');
      fireEvent.click(within(await screen.findByRole('alertdialog', { name: 'Atenção a 2 itens' })).getByRole('button', { name: 'Cancelar' }));
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
      expect(lines()).toEqual(before);
      expect(h.calls.logFood).not.toHaveBeenCalled();
      // Asked again, it warns again.
      await click('Registrar 3 itens');
      expect(await screen.findByRole('alertdialog', { name: 'Atenção a 2 itens' })).toBeTruthy();
    });

    it.each(['getFood', 'getRecipe', 'getDietaryRestrictions'] as const)('[RF-ALI-DIARIO-017] C03 sem %s, não registra e avisa; quando a leitura volta, pergunta', async (read) => {
      let down = true;
      const real = fake()[read] as (...args: unknown[]) => Promise<never>;
      const h = await chooseThree({ [read]: async (...args: unknown[]) => {
        if (down) throw new Error('unavailable');
        return real(...args);
      } });
      await click('Registrar 3 itens');
      expect((await screen.findByRole('alert')).textContent).toContain('Não foi possível carregar');
      expect(h.calls.logFood).not.toHaveBeenCalled();
      down = false;
      await click('Registrar 3 itens');
      expect(await screen.findByRole('alertdialog', { name: 'Atenção a 2 itens' })).toBeTruthy();
      expect(screen.queryByText('Não foi possível carregar')).toBeNull();
      expect(h.calls.logFood).not.toHaveBeenCalled();
    });

    it('[RF-ALI-DIARIO-017] C03 item desmarcado enquanto as leituras chegam: não registra nem pergunta pelo pedido antigo', async () => {
      let arrive = () => {};
      const waiting = new Promise<void>((resolve) => (arrive = resolve));
      const h = await chooseThree({ getRecipe: async (...args) => waiting.then(() => fake().getRecipe(...args)) });
      await click('Registrar 3 itens');
      await waitFor(() => expect(h.calls.getRecipe).toHaveBeenCalled());
      await click(`Tirar ${CURRY} dos escolhidos`);
      arrive();
      await waitFor(() => expect(h.client.isFetching()).toBe(0));
      expect(screen.queryByRole('alertdialog')).toBeNull();
      expect(h.calls.logFood).not.toHaveBeenCalled();
      await click('Registrar 2 itens');
      expect(await screen.findByRole('alertdialog', { name: 'Atenção a 1 item' })).toBeTruthy();
    });

    it('[RF-ALI-DIARIO-017] C03 item apagado do catálogo: quem responde é o serviço', async () => {
      const gone = async () => {
        throw new FoodsError('recipe-not-found');
      };
      const h = await chooseThree({ getRecipe: gone, logFood: gone, getDietaryRestrictions: async () => ({ diet: null, restrictions: [], excludedAllergens: [] }) });
      await click('Registrar 3 itens');
      await waitFor(() => expect(h.calls.logFood).toHaveBeenCalledTimes(1));
      expect(await screen.findByRole('alert')).toBeTruthy();
      expect(screen.queryByText('Não foi possível carregar')).toBeNull();
    });
  });
});
