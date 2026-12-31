// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';
import { quantityStep, swapQuantity, type PlannedMeal } from '../src/domain/diary.ts';
import { FoodsError, type FoodsGateway } from '../src/domain/foods-gateway.ts';
import { meal, renderFoods } from './harness.tsx';

afterEach(cleanup);

const plannedEntries = (h: Awaited<ReturnType<typeof renderFoods>>, memberId: string) => h.state.diary.entries.filter((e) => e.memberId === memberId && e.date === '2026-12-12' && e.fromMenu && e.meal === 'dinner');

/** "Comi o planejado" opens the sheet "Registrar jantar" (DEC-526). */
const openSheet = async () => {
  fireEvent.click(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' }));
  return screen.findByRole('dialog', { name: 'Registrar jantar' });
};

describe('RF-ALI-DIARIO-006 Registrar a refeição planejada no cardápio ("Comi o planejado")', () => {
  it('[RF-ALI-DIARIO-006] C01 Comi o planejado: o jantar ganha a receita com a porção do cardápio e a marca "do cardápio"', async () => {
    const h = await renderFoods('/diary');
    const dinner = await meal('Jantar');
    expect(within(dinner).getByText('Omelete de legumes')).toBeTruthy();
    expect(dinner.textContent).toContain('No cardápio: Omelete de legumes · 1,25 porção');
    const sheet = await openSheet();
    // Each item of the planned meal, checked, with the member's portion.
    expect((within(sheet).getByRole('checkbox', { name: /Omelete de legumes/ }) as HTMLInputElement).checked).toBe(true);
    expect(sheet.textContent).toContain('Do cardápio · 513 kcal');
    expect((within(sheet).getByLabelText('Quantidade') as HTMLInputElement).value).toBe('1,25');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    expect(await screen.findByText('Jantar registrado: Omelete de legumes, 1,25 porção.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), { memberId: 'guilherme', date: '2026-12-12', meal: 'dinner' });
    await waitFor(async () => expect(within(await meal('Jantar')).queryByRole('button', { name: 'Comi o planejado' })).toBeNull());
    const after = await meal('Jantar');
    expect(after.textContent).toContain('1,25 porção · do cardápio');
    expect(plannedEntries(h, 'guilherme')).toHaveLength(1);
  });

  it('[RF-ALI-DIARIO-006] C02 Comi diferente: mudar a porção para 1 na folha registra 1 porção "do cardápio"', async () => {
    const h = await renderFoods('/diary');
    const sheet = await openSheet();
    fireEvent.change(within(sheet).getByLabelText('Quantidade'), { target: { value: '1' } });
    expect(sheet.textContent).toContain('Do cardápio · 410 kcal');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    expect(await screen.findByText('Jantar registrado: Omelete de legumes, 1 porção.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), { memberId: 'guilherme', date: '2026-12-12', meal: 'dinner', servings: 1 });
    expect(plannedEntries(h, 'guilherme')[0]).toMatchObject({ quantity: 1, kind: 'planned', values: { kcal: 410 } });
  });

  it('[RF-ALI-DIARIO-006] C02 Comi diferente: desmarcar o único item não registra nada', async () => {
    const h = await renderFoods('/diary');
    const sheet = await openSheet();
    fireEvent.click(within(sheet).getByRole('checkbox', { name: /Omelete de legumes/ }));
    expect((within(sheet).getByRole('button', { name: 'Registrar tudo' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(within(sheet).getByRole('checkbox', { name: /Omelete de legumes/ }));
    fireEvent.change(within(sheet).getByLabelText('Quantidade'), { target: { value: '1,1' } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    expect(await within(sheet).findByText('Informe de 0,25 a 3 porções, de 0,25 em 0,25.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
  });

  it('[RF-ALI-DIARIO-006] C03 Sem cardápio para a refeição: o almoço não mostra "Comi o planejado"', async () => {
    await renderFoods('/diary');
    const lunch = await meal('Almoço');
    expect(within(lunch).queryByRole('button', { name: 'Comi o planejado' })).toBeNull();
    expect(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' })).toBeTruthy();
  });

  it('[RF-ALI-DIARIO-006] C06 Refeição que já tem registro: a refeição com qualquer registro não mostra "Comi o planejado"; sem o último registro, ele volta', async () => {
    const h = await renderFoods('/diary/add?meal=dinner');
    fireEvent.click(await screen.findByRole('button', { name: 'Calorias rápidas' }));
    await screen.findByRole('heading', { name: 'Calorias rápidas', level: 1 });
    fireEvent.change(screen.getByRole('textbox', { name: /^Descrição/ }), { target: { value: 'Sopa na casa da avó' } });
    fireEvent.change(screen.getByRole('textbox', { name: /^Calorias/ }), { target: { value: '250' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    cleanup();
    await renderFoods('/diary', { state: h.state });
    const dinner = await meal('Jantar');
    const soup = await within(dinner).findByRole('button', { name: /^Sopa na casa da avó/ });
    expect(within(dinner).queryByRole('button', { name: 'Comi o planejado' })).toBeNull();
    expect(dinner.textContent).not.toContain('No cardápio:');
    fireEvent.click(soup);
    fireEvent.click(await screen.findByRole('button', { name: 'Remover' }));
    await waitFor(async () => expect(within(await meal('Jantar')).getByRole('button', { name: 'Comi o planejado' })).toBeTruthy());
  });

  it('[RF-ALI-DIARIO-006] C04 Membro sem meta: o registro usa 1 porção', async () => {
    const h = await renderFoods('/diary?member=lia');
    const sheet = await openSheet();
    expect((within(sheet).getByLabelText('Quantidade') as HTMLInputElement).value).toBe('1');
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    expect(await screen.findByText('Jantar registrado: Omelete de legumes, 1 porção.')).toBeTruthy();
    expect(plannedEntries(h, 'lia')[0]!.quantity).toBe(1);
  });

  it('[RF-ALI-DIARIO-006] C05 Trocar um item: a quantidade sugerida mantém as calorias (RN-ALI-DIARIO-020)', () => {
    // The scenario's numbers: the salad's 350 kcal in rice at 115 kcal per escumadeira -> 3 escumadeiras.
    expect(swapQuantity(350, 115, quantityStep('medida-escumadeira'), 1)).toBe(3);
    // Grams and milliliters go in steps of 5; servings and units in steps of 0.25.
    expect(swapQuantity(350, 1.28, quantityStep('gram'), 100)).toBe(275);
    expect(swapQuantity(512.5, 410, quantityStep('serving'), 1)).toBe(1.25);
    // Never below one step; without calories, the new item's default quantity.
    expect(swapQuantity(10, 410, 0.25, 1)).toBe(0.25);
    expect(swapQuantity(0, 115, 0.25, 1)).toBe(1);
    expect(swapQuantity(350, 0, 5, 100)).toBe(100);
  });

  it('[RF-ALI-DIARIO-006] C05 Trocar um item: o arroz entra no lugar da omelete com 4,5 escumadeiras e a marca "do cardápio"', async () => {
    const h = await renderFoods('/diary');
    const sheet = await openSheet();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Trocar Omelete de legumes' }));
    const search = await screen.findByRole('dialog', { name: 'Trocar Omelete de legumes' });
    fireEvent.change(within(search).getByRole('searchbox'), { target: { value: 'arroz' } });
    fireEvent.click(await within(search).findByRole('button', { name: /^Arroz branco cozido/ }));
    const swapped = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    await waitFor(() => expect(swapped.textContent).toContain('No lugar de Omelete de legumes · 518 kcal'));
    expect((within(swapped).getByLabelText('Quantidade') as HTMLInputElement).value).toBe('4,5');
    expect(swapped.textContent).toContain('Quantidade sugerida para manter as calorias. Você pode mudar.');
    fireEvent.change(within(swapped).getByLabelText('Quantidade'), { target: { value: '4' } });
    fireEvent.click(within(swapped).getByRole('button', { name: 'Registrar tudo' }));
    expect(await screen.findByText('Jantar registrado: Arroz branco cozido, 4 escumadeiras.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).toHaveBeenCalledWith(expect.any(String), {
      memberId: 'guilherme',
      date: '2026-12-12',
      meal: 'dinner',
      replacement: { kind: 'food', foodId: 'alimento-arroz-branco-cozido', measureId: 'medida-escumadeira', quantity: 4 },
    });
    expect(plannedEntries(h, 'guilherme')).toEqual([expect.objectContaining({ kind: 'food', name: 'Arroz branco cozido', quantity: 4, fromMenu: true })]);
    // Logged from the menu: the dinner no longer offers "Comi o planejado" and the item says "do cardápio".
    await waitFor(async () => expect(within(await meal('Jantar')).queryByRole('button', { name: 'Comi o planejado' })).toBeNull());
    expect((await meal('Jantar')).textContent).toContain('do cardápio');
  });

  it('[RF-ALI-DIARIO-006] C05 Trocar um item: uma sugestão acima do limite do serviço pede outra quantidade', async () => {
    const h = await renderFoods('/diary');
    fireEvent.click(within(await openSheet()).getByRole('button', { name: 'Trocar Omelete de legumes' }));
    const search = await screen.findByRole('dialog', { name: 'Trocar Omelete de legumes' });
    fireEvent.change(within(search).getByRole('searchbox'), { target: { value: 'café coado' } });
    fireEvent.click(await within(search).findByRole('button', { name: /^Café coado/ }));
    const sheet = await screen.findByRole('dialog', { name: 'Registrar jantar' });
    fireEvent.change(within(sheet).getByRole('combobox', { name: 'Medida' }), { target: { value: 'milliliter' } });
    // The omelet's calories in black coffee are more than 10,000 mL.
    const quantity = within(sheet).getByLabelText('Quantidade') as HTMLInputElement;
    // Without the thousands separator: with "25.900", deleting a digit would log 2.59 mL.
    expect(quantity.value).toMatch(/^\d{5,}$/);
    expect(Number(quantity.value)).toBeGreaterThan(10_000);
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    expect(await within(sheet).findByText('Informe uma quantidade menor.')).toBeTruthy();
    expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    fireEvent.change(quantity, { target: { value: quantity.value.slice(0, -1) } });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalled());
    const sent = h.calls.logPlannedMeal.mock.calls[0]![1] as { replacement: { quantity: number } };
    expect(sent.replacement.quantity).toBeGreaterThan(1000);
  });

  // DIV-2472, DEC-2544.
  describe('item com restrição', () => {
    const REASON = 'Contém leite: atenção à intolerância à lactose de Guilherme';
    const logAll = (sheet: HTMLElement) => fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar tudo' }));
    const swapForStrogonoff = async () => {
      fireEvent.click(within(await openSheet()).getByRole('button', { name: 'Trocar Omelete de legumes' }));
      const search = await screen.findByRole('dialog', { name: 'Trocar Omelete de legumes' });
      fireEvent.change(within(search).getByLabelText('Buscar alimento ou receita'), { target: { value: 'strogonoff' } });
      fireEvent.click(await within(search).findByText('Strogonoff leve de frango'));
      return screen.findByRole('dialog', { name: 'Registrar jantar' });
    };

    it('[RF-ALI-DIARIO-006] C07 Item com restrição: a troca com leite pergunta antes; "Registrar" grava os dois', async () => {
      const h = await renderFoods('/diary', { persona: 'twoPlanned' });
      const sheet = await swapForStrogonoff();
      logAll(sheet);
      const warning = await screen.findByRole('alertdialog', { name: 'Atenção a 1 item' });
      expect(within(warning).getAllByRole('listitem').map((i) => i.textContent)).toEqual([`Strogonoff leve de frango${REASON}`]);
      expect(warning.textContent).toContain('O aviso não impede: registrar os 2 itens mesmo assim?');
      expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
      fireEvent.click(within(warning).getByRole('button', { name: 'Registrar' }));
      expect(await screen.findByText('2 itens registrados no jantar.')).toBeTruthy();
      expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(2);
    });

    it('[RF-ALI-DIARIO-006] C07 "Cancelar" não registra nada e volta à folha com a troca feita', async () => {
      const h = await renderFoods('/diary', { persona: 'twoPlanned' });
      const sheet = await swapForStrogonoff();
      const before = sheet.textContent;
      logAll(sheet);
      fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancelar' }));
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
      expect(screen.getByRole('dialog', { name: 'Registrar jantar' }).textContent).toBe(before);
      expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    });

    const allergicToEgg = { getDietaryRestrictions: async () => ({ diet: null, restrictions: ['allergy-egg'], excludedAllergens: ['egg'] }) } satisfies Partial<FoodsGateway>;

    it('[RF-ALI-DIARIO-006] C07 item que já veio do cardápio, sozinho: o aviso de um item', async () => {
      const h = await renderFoods('/diary', { gateway: allergicToEgg });
      logAll(await openSheet());
      const warning = await screen.findByRole('alertdialog', { name: /^Contém ovo: atenção à .* de Guilherme$/ });
      expect(warning.textContent).toContain('Omelete de legumes está marcado com ovo. O aviso não impede: registrar mesmo assim?');
      expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
      fireEvent.click(within(warning).getByRole('button', { name: 'Registrar' }));
      await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1));
    });

    it('[RF-ALI-DIARIO-006] C07 receita apagada depois do cardápio: os ingredientes dizem o que ela contém', async () => {
      const getFood = async (_familyId: string, foodId: string) => ({ foodId, source: 'base', name: foodId, state: 'solid', per100: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }, measures: [], split: { carbs: 0, protein: 0, fat: 0 }, verified: false, allergens: foodId === 'alimento-ovo' ? ['egg'] : [] }) as Awaited<ReturnType<FoodsGateway['getFood']>>;
      const h = await renderFoods('/diary', { gateway: { ...allergicToEgg, getFood, getRecipe: async () => { throw new FoodsError('recipe-not-found'); } } });
      logAll(await openSheet());
      expect(await screen.findByRole('alertdialog', { name: /^Contém ovo/ })).toBeTruthy();
      expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    });

    // The menu keeps its own copy (RN-ALI-RECEITA-006), and the service logs from it.
    describe('conteúdo que o catálogo não tem mais', () => {
      const gone = { getRecipe: async () => { throw new FoodsError('recipe-not-found'); }, getFood: async () => { throw new FoodsError('food-not-found'); } } satisfies Partial<FoodsGateway>;
      const free = { getDietaryRestrictions: async () => ({ diet: null, restrictions: [], excludedAllergens: [] }) } satisfies Partial<FoodsGateway>;
      const plans: Record<string, Partial<PlannedMeal>> = {
        'alimento apagado': { itemKind: 'food', recipeId: 'alimento-apagado', ingredients: [] },
        'receita e ingrediente apagados': {},
        'receita apagada de um cardápio antigo, sem ingredientes': { ingredients: [] },
      };
      const withPlan = (change: Partial<PlannedMeal>) => {
        const state = createFakeFoodsState();
        const day = state.diary.planned['guilherme']!['2026-12-12']!;
        state.diary.planned['guilherme']!['2026-12-12'] = day.map((p) => (p.meal === 'dinner' ? { ...p, ...change } : p));
        return state;
      };

      it.each(Object.keys(plans))('[RF-ALI-DIARIO-006] C07 %s: quem não tem restrição registra sem aviso', async (name) => {
        const h = await renderFoods('/diary', { state: withPlan(plans[name]!), gateway: { ...gone, ...free } });
        logAll(await openSheet());
        await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1));
        expect(screen.queryByRole('alertdialog')).toBeNull();
      });

      it.each(Object.keys(plans))('[RF-ALI-DIARIO-006] C08 Prato que saiu do catálogo: %s, e quem tem restrição registra depois do aviso', async (name) => {
        const h = await renderFoods('/diary', { state: withPlan(plans[name]!), gateway: { ...gone, ...allergicToEgg } });
        logAll(await openSheet());
        const warning = await screen.findByRole('alertdialog', { name: 'Não foi possível conferir as restrições de Guilherme' });
        expect(warning.textContent).toContain('Omelete de legumes não está mais no catálogo. O aviso não impede: registrar mesmo assim?');
        expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
        fireEvent.click(within(warning).getByRole('button', { name: 'Registrar' }));
        await waitFor(() => expect(h.calls.logPlannedMeal).toHaveBeenCalledTimes(1));
      });

      it('[RF-ALI-DIARIO-006] C08 só um ingrediente saiu do catálogo: o aviso diz o que os outros contêm e que não conferiu tudo', async () => {
        const getFood: FoodsGateway['getFood'] = async (_familyId, foodId) => {
          if (foodId !== 'alimento-ovo') throw new FoodsError('food-not-found');
          return { foodId, source: 'base', name: foodId, state: 'solid', per100: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }, measures: [], split: { carbs: 0, protein: 0, fat: 0 }, verified: false, allergens: ['egg'] } as Awaited<ReturnType<FoodsGateway['getFood']>>;
        };
        const h = await renderFoods('/diary', { gateway: { ...gone, ...allergicToEgg, getFood } });
        logAll(await openSheet());
        const warning = await screen.findByRole('alertdialog', { name: /^Contém ovo: .*\. Não foi possível conferir as restrições de Guilherme$/ });
        expect(warning.textContent).toContain('Omelete de legumes está marcado com ovo.');
        expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
      });

      it('[RF-ALI-DIARIO-006] C08 falha ao ler um ingrediente não é prato que saiu do catálogo: nada é registrado', async () => {
        const h = await renderFoods('/diary', { gateway: { ...gone, ...allergicToEgg, getFood: async () => { throw new Error('unavailable'); } } });
        const sheet = await openSheet();
        logAll(sheet);
        expect((await within(sheet).findByRole('alert')).textContent).toContain('Não foi possível carregar');
        expect(screen.queryByRole('alertdialog')).toBeNull();
        expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
      });
    });

    it('[RF-ALI-DIARIO-006] C07 sem ler a receita, não registra e avisa', async () => {
      const h = await renderFoods('/diary', { gateway: { getRecipe: async () => { throw new Error('unavailable'); } } });
      const sheet = await openSheet();
      logAll(sheet);
      expect((await within(sheet).findByRole('alert')).textContent).toContain('Não foi possível carregar');
      expect(h.calls.logPlannedMeal).not.toHaveBeenCalled();
    });
  });
});
