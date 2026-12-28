// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dishName, pickPerson, portionField, typeIn } from './adjust-steps.ts';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';
import { createFakeMenuGateway } from '../src/adapters/outbound/fake-menu-gateway.ts';

const WED = '2026-12-16';
const adjust = `/menu/meal?week=${NEXT_WEEK}&date=${WED}&meal=dinner`;

describe('RF-ALI-CARDAPIO-004 Ajustar uma refeição', () => {
  it('[RF-ALI-CARDAPIO-004] C01 Trocar a receita: o jantar de quarta passa a usar a receita escolhida', async () => {
    const h = await renderMenu(adjust, { state: await stateWithDraft() });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Salada de grão-de-bico/ }));
    await waitFor(() => expect(dishName()).toBe('Salada de grão-de-bico'));
    await click('Salvar');
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}&day=${WED}`));
    expect(h.calls.updateMeal).toHaveBeenCalledWith('familia-exemplo', h.state.menus[NEXT_WEEK]!.menuId, { date: WED, meal: 'dinner', recipeId: 'receita-salada-de-grao-de-bico' });
    expect(h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === WED && m.meal === 'dinner')!.recipeName).toBe('Salada de grão-de-bico');
    expect(await screen.findByText('Refeição salva.')).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-004] C02 Ajustar porção manualmente: a porção fica marcada como manual', async () => {
    const h = await renderMenu(adjust, { state: await stateWithDraft() });
    await pickPerson('Marina');
    typeIn(await portionField(), '1,5');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: WED, meal: 'dinner', servings: [{ memberId: 'marina', servings: 1.5 }] });
    expect(h.state.menus[NEXT_WEEK]!.meals.find((m) => m.date === WED && m.meal === 'dinner')!.servings.find((s) => s.memberId === 'marina')).toEqual({ memberId: 'marina', servings: 1.5, manual: true });
  });

  it('[RF-ALI-CARDAPIO-004] C03 Receita de categoria incompatível: avisa e pede confirmação (permitido)', async () => {
    await renderMenu(adjust, { state: await stateWithDraft() });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Mamão com aveia/ }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Usar “Mamão com aveia” no jantar?' });
    expect(within(confirm).getByText(/a categoria não combina com o jantar/)).toBeTruthy();
    fireEvent.click(within(confirm).getByRole('button', { name: 'Usar mesmo assim' }));
    await waitFor(() => expect(dishName()).toBe('Mamão com aveia'));
  });

  it('[RF-ALI-CARDAPIO-004] C02 a porção salva chega numa leitura tardia sem apagar o que foi digitado (DIV-207)', async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    const menuId = state.menus[NEXT_WEEK]!.menuId;
    await fake.updateMeal('familia-exemplo', menuId, { date: WED, meal: 'dinner', servings: [{ memberId: 'marina', servings: 1.5 }] });
    const stale = structuredClone(state.menus[NEXT_WEEK]!);
    const meal = stale.meals.find((m) => m.date === WED && m.meal === 'dinner')!;
    (meal as { servings: unknown }).servings = meal.servings.map((x) => (x.memberId === 'marina' ? { memberId: 'marina', servings: 1 } : x));
    // First read: the projection still has the old portion; the next ones have Marina's 1,5 (manual).
    let first = true;
    await renderMenu(adjust, {
      state,
      gateway: {
        getWeeklyMenu: async (familyId, weekStart, call) => {
          if (first && weekStart === NEXT_WEEK) {
            first = false;
            return stale;
          }
          return fake.getWeeklyMenu(familyId, weekStart, call);
        },
      },
    });
    await pickPerson('Marina');
    expect((await portionField()).value).toBe('1');
    await pickPerson('Lia');
    typeIn(await portionField(), '0,5');
    // A command elsewhere on the screen reads the menu again (useMenuAction invalidates it).
    await click('Repetir em outros dias');
    const sheet = await screen.findByRole('dialog', { name: /^Repetir o jantar/ });
    fireEvent.click(within(sheet).getAllByRole('checkbox')[0]!);
    fireEvent.click(within(sheet).getByRole('button', { name: /^Repetir em 1 dia/ }));
    await pickPerson('Marina');
    await waitFor(async () => expect((await portionField()).value).toBe('1,5'));
    await pickPerson('Lia');
    expect((await portionField()).value).toBe('0,5');
  });

  it('[RF-ALI-CARDAPIO-004] C02 os membros que chegam numa leitura tardia entram com a porção, sem apagar o que foi digitado', async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    // First read: the list of members lags behind a new family and has only Marina; the next one has everyone.
    let first = true;
    const h = await renderMenu(adjust, {
      state,
      gateway: {
        getContext: async (call) => {
          const context = (await fake.getContext(call))!;
          if (!first) return context;
          first = false;
          return { ...context, members: context.members.filter((m) => m.memberId === 'marina') };
        },
      },
    });
    await pickPerson('Marina');
    typeIn(await portionField(), '1,5');
    expect(screen.queryByRole('button', { name: 'Lia' })).toBeNull();
    await h.client.invalidateQueries({ predicate: (query) => query.meta?.['household'] === true });
    await pickPerson('Lia');
    expect((await portionField()).value).toMatch(/\d/);
    await pickPerson('Marina');
    expect((await portionField()).value).toBe('1,5');
  });

  it('[RF-ALI-CARDAPIO-004] C02 reabrir logo depois de salvar mostra a porção salva, ajustada à mão, antes da projeção (DIV-207)', async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    // The read side lags: every read still has the portion of before the save.
    const before = structuredClone(state.menus[NEXT_WEEK]!);
    const h = await renderMenu(adjust, {
      state,
      gateway: { getWeeklyMenu: async (familyId, weekStart, call) => (weekStart === NEXT_WEEK ? structuredClone(before) : fake.getWeeklyMenu(familyId, weekStart, call)) },
    });
    await pickPerson('Marina');
    typeIn(await portionField(), '1,5');
    await click('Salvar');
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}&day=${WED}`));
    const open = await waitFor(() => {
      const a = [...document.querySelectorAll<HTMLAnchorElement>('a[href*="/menu/meal"]')].find((x) => x.href.includes(`date=${WED}`) && x.href.includes('meal=dinner'));
      expect(a).toBeTruthy();
      return a!;
    });
    fireEvent.click(open);
    await pickPerson('Marina');
    await waitFor(async () => expect((await portionField()).value).toBe('1,5'));
    expect(screen.getByRole('button', { name: 'Voltar ao calculado' })).toBeTruthy();
  });

  it('[RF-ALI-CARDAPIO-004] C01 trocar a receita depois de salvar a porção esquece a porção guardada: as porções são recalculadas (DIV-207)', async () => {
    const state = await stateWithDraft();
    const fake = createFakeMenuGateway(state);
    // The read side lags: every read still has the menu of before the saves.
    const before = structuredClone(state.menus[NEXT_WEEK]!);
    const h = await renderMenu(adjust, {
      state,
      gateway: { getWeeklyMenu: async (familyId, weekStart, call) => (weekStart === NEXT_WEEK ? structuredClone(before) : fake.getWeeklyMenu(familyId, weekStart, call)) },
    });
    const reopen = async () => {
      await waitFor(() => expect(h.location()).toBe(`/menu?week=${NEXT_WEEK}&day=${WED}`));
      const open = await waitFor(() => {
        const a = [...document.querySelectorAll<HTMLAnchorElement>('a[href*="/menu/meal"]')].find((x) => x.href.includes(`date=${WED}`) && x.href.includes('meal=dinner'));
        expect(a).toBeTruthy();
        return a!;
      });
      fireEvent.click(open);
      await pickPerson('Marina');
      return portionField();
    };
    await pickPerson('Marina');
    typeIn(await portionField(), '1,5');
    await click('Salvar');
    expect((await reopen()).value).toBe('1,5');
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Salada de grão-de-bico/ }));
    await waitFor(() => expect(dishName()).toBe('Salada de grão-de-bico'));
    await click('Salvar');
    const marina = await reopen();
    expect(marina.value).not.toBe('1,5');
    expect(screen.queryByRole('button', { name: 'Voltar ao calculado' })).toBeNull();
  });
});
