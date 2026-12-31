// @vitest-environment jsdom
// The gateway gives the context without members when only their read fails (DIV-2583): every page still opens, and in
// "Ajustar refeição" the person adjusts their own amounts.
import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { createFakeMenuGateway, createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { menuKeys } from '../src/adapters/inbound/ui/use-menu.ts';
import { amountField, pickPerson, typeIn } from './adjust-steps.ts';
import { click, renderMenu, WEEK } from './harness.tsx';
import { forgetUnits } from './units.ts';

const SATURDAY = '2026-12-12';
const LUNCH = `/menu/meal?date=${SATURDAY}&meal=lunch`;
const RICE = 'alimento-arroz-branco-cru';
const rice = () => amountField('Arroz branco cru, em gramas');

/** The family of the example, whose member list can fail. */
function family(listFails: boolean) {
  const state = createFakeMenuState('flexible');
  const fake = createFakeMenuGateway(state);
  const list = { fails: listFails };
  const getContext = async () => {
    const context = (await fake.getContext())!;
    return list.fails ? { ...context, members: [] } : context;
  };
  return { list, options: { state, gateway: { getContext } } };
}

afterEach(forgetUnits);

describe('DIV-2583 Cardápio sem a lista de membros', () => {
  it.each([
    [`/menu?week=${WEEK}`, 'Frango ao curry com arroz'],
    ['/menu/today', 'Frango ao curry com arroz'],
    ['/menu/plan?week=2026-12-14', /./],
    ['/menu/shopping', /./],
  ])('%s abre', async (path, text) => {
    await renderMenu(path, family(true).options);
    await screen.findAllByText(text);
    // Also after everything the page reads has answered.
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
    expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    expect(screen.queryByText(/^Não foi possível carregar/)).toBeNull();
  });

  it('[RF-ALI-CARDAPIO-015] "Ajustar refeição" abre, e a própria quantidade é salva', async () => {
    const h = await renderMenu(LUNCH, family(true).options);
    expect((await rice()).value).toBe('80');
    typeIn(await rice(), '70');
    // Who is not in the list still counts in what there is to prepare.
    expect(within(await screen.findByRole('region', { name: 'Quantidade' })).getByText('Preparar 176 g no total: Você 70')).toBeTruthy();
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    const [{ memberId }] = [(await h.calls.getContext.mock.results[0]!.value) as { memberId: string }];
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId, foodId: RICE, amount: 70 }] });
  });

  it('[RF-ALI-CARDAPIO-015] a lista que falha com a página aberta não perde o que foi mudado para outra pessoa', async () => {
    const { list, options } = family(false);
    const h = await renderMenu(LUNCH, options);
    await pickPerson('Marina');
    typeIn(await rice(), '50');
    list.fails = true;
    await act(() => h.client.refetchQueries({ queryKey: menuKeys.context }));
    expect(screen.getByRole('button', { name: 'Marina' }).getAttribute('aria-pressed')).toBe('true');
    expect((await rice()).value).toBe('50');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: 'marina', foodId: RICE, amount: 50 }] });
  });

  it('[RF-ALI-CARDAPIO-015] vale a última lista lida, também quando a página abriu sem ela', async () => {
    const { list, options } = family(true);
    const h = await renderMenu(LUNCH, options);
    await rice();
    list.fails = false;
    await act(() => h.client.refetchQueries({ queryKey: menuKeys.context }));
    await pickPerson('Marina');
    typeIn(await rice(), '50');
    list.fails = true;
    await act(() => h.client.refetchQueries({ queryKey: menuKeys.context }));
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: 'marina', foodId: RICE, amount: 50 }] });
  });
});
