// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { portionOf, valuesOf, withAmount, withServings } from '../src/domain/adjust.ts';
import { createFakeMenuState } from '../src/adapters/outbound/fake-menu-gateway.ts';
import { amountField, pickPerson, portionField, typeIn } from './adjust-steps.ts';
import { click, renderMenu, words, WEEK } from './harness.tsx';

const SATURDAY = '2026-12-12';
const lunch = `/menu/meal?week=${WEEK}&date=${SATURDAY}&meal=lunch`;
const dinner = `/menu/meal?week=${WEEK}&date=${SATURDAY}&meal=dinner`;
const RICE = 'alimento-arroz-branco-cru';
const impact = () => screen.findAllByRole('region', { name: 'Impacto no dia' }).then(([first]) => words(first!));
const rice = () => amountField('Arroz branco cru, em gramas');

describe('RF-ALI-CARDAPIO-015 Ajustar com barra e ver o impacto no dia', () => {
  it('[RF-ALI-CARDAPIO-015] C01 Ver o impacto enquanto arrasta: arroz de 80 para 100 g leva o dia de 2.094 a 2.167 kcal', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    await waitFor(async () => expect(await impact()).toContain('2.094 de 2.200 kcal'));
    expect(await impact()).toContain('Sábado, seu dia');
    fireEvent.change(await screen.findByRole('slider', { name: 'Arroz branco cru' }), { target: { value: '100' } });
    expect((await rice()).value).toBe('100');
    const text = await impact();
    expect(text).toContain('2.167 de 2.200 kcal');
    expect(text).toContain('Antes 2.094 kcal, agora 2.167 kcal (+73)');
    expect(h.calls.updateMeal).not.toHaveBeenCalled();
  });

  it('[RF-ALI-CARDAPIO-015] C02 Trocar de pessoa sem perder o ajuste: o painel passa a ser do dia dela, e o que mudou para você fica', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await rice(), '100');
    await pickPerson('Marina');
    await waitFor(async () => expect(await impact()).toContain('Sábado, dia de Marina'));
    typeIn(await rice(), '50');
    expect(words(await screen.findByRole('region', { name: 'Quantidade' }))).toContain('Preparar 196 g no total: Você 100 · Marina 50 · Lia 46');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    expect(h.calls.updateMeal.mock.calls[0]![2].ingredientAmounts).toEqual([
      { memberId: 'guilherme', foodId: RICE, amount: 100 },
      { memberId: 'marina', foodId: RICE, amount: 50 },
    ]);
  });

  it('[RF-ALI-CARDAPIO-015] C03 Ajustar a porção pela barra: 1,25 para 1,5 leva o jantar a 615 kcal e o dia a 2.197', async () => {
    await renderMenu(dinner, { persona: 'flexible' });
    const bar = await screen.findByRole<HTMLInputElement>('slider', { name: 'Porção' });
    expect(words(screen.getByRole('region', { name: 'Quantidade' }))).toContain('513 kcal');
    fireEvent.keyDown(bar, { key: 'ArrowRight' });
    expect((await portionField()).value).toBe('1,5');
    expect(words(screen.getByRole('region', { name: 'Quantidade' }))).toContain('615 kcal');
    expect(await impact()).toContain('Antes 2.094 kcal, agora 2.197 kcal');
  });

  it('[RF-ALI-CARDAPIO-015] C04 Digitar o valor: 150 g passa do fim da barra, e a barra fica cheia', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await rice(), '150');
    expect((await rice()).value).toBe('150');
    const bar = await screen.findByRole<HTMLInputElement>('slider', { name: 'Arroz branco cru' });
    expect(Number(bar.max)).toBeLessThan(150);
    expect(bar.value).toBe(bar.max);
  });

  it('[RF-ALI-CARDAPIO-015] C05 Pessoa sem meta: só o total do dia', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    await pickPerson('Lia');
    await waitFor(async () => expect(await impact()).toContain('Sem meta: só o total do dia.'));
    expect(await impact()).toMatch(/[\d.]+ kcal no dia/);
    expect(await impact()).not.toContain('Restam');
  });

  it('[RN-ALI-CARDAPIO-020] trocar a receita mostra o dia com ela antes de salvar', async () => {
    const h = await renderMenu(dinner, { persona: 'flexible' });
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Salada de grão-de-bico/ }));
    await screen.findByRole('heading', { name: 'Salada de grão-de-bico' });
    expect(await impact()).toMatch(/Antes 2\.094 kcal, agora|Sem mudança nas calorias do dia\./);
    expect(h.calls.previewDay).toHaveBeenLastCalledWith('familia-exemplo', { date: SATURDAY, choices: [], adjust: { meal: 'dinner', recipeId: 'receita-salada-de-grao-de-bico' } });
    expect(h.calls.updateMeal).not.toHaveBeenCalled();
  });

  it('[RF-ALI-CARDAPIO-015] C06 Voltar ao calculado: o que não foi salvo volta na hora; o que já estava salvo é calculado de novo', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await rice(), '100');
    await click('Voltar ao calculado');
    expect((await rice()).value).toBe('80');
    expect(h.calls.previewDay).not.toHaveBeenCalled();
    typeIn(await rice(), '100');
    await click('Salvar');
    fireEvent.click(await screen.findByRole('link', { name: 'Ajustar Frango ao curry com arroz' }));
    await waitFor(async () => expect((await rice()).value).toBe('100'));
    await click('Voltar ao calculado');
    await waitFor(() => expect(h.calls.previewDay).toHaveBeenCalledWith('familia-exemplo', { date: SATURDAY, choices: [], adjust: { meal: 'lunch', recalculate: ['guilherme'] } }));
    await waitFor(async () => expect((await rice()).value).toBe('80'));
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(2));
    expect(h.calls.updateMeal.mock.calls[1]![2]).toEqual({ date: SATURDAY, meal: 'lunch', recalculate: ['guilherme'] });
  });

  it('[RF-ALI-CARDAPIO-015] C07 Barra com leitor de tela e teclado: diz a quantidade e a da receita, e anda de 5 em 5 g', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    const bar = await screen.findByRole<HTMLInputElement>('slider', { name: 'Arroz branco cru' });
    await waitFor(() => expect(bar.getAttribute('aria-valuetext')).toMatch(/^80 g, na receita:? 46 g$/));
    fireEvent.keyDown(bar, { key: 'ArrowRight' });
    expect((await rice()).value).toBe('85');
  });

  it('[RN-ALI-CARDAPIO-020] mudar a porção multiplica os flexíveis e envia o que está na tela', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await portionField(), '1,5');
    expect((await rice()).value).toBe('120');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    const change = h.calls.updateMeal.mock.calls[0]![2];
    expect(change.servings).toEqual([{ memberId: 'guilherme', servings: 1.5 }]);
    expect(change.ingredientAmounts).toContainEqual({ memberId: 'guilherme', foodId: RICE, amount: 120 });
  });

  it('[RN-ALI-CARDAPIO-020] sair sem mudar nada não envia nada', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    await rice();
    await click('Salvar');
    await waitFor(() => expect(h.location()).toBe(`/menu?week=${WEEK}&day=${SATURDAY}`));
    expect(h.calls.updateMeal).not.toHaveBeenCalled();
  });

  it('[RN-ALI-CARDAPIO-020] a conta da barra: valor do prato com a porção e o flexível mudados', () => {
    const meal = createFakeMenuState('flexible').menus[WEEK]!.meals.find((m) => m.date === SATURDAY && m.meal === 'lunch')!;
    const mine = portionOf(meal, 'guilherme');
    const more = valuesOf(meal, withAmount(mine, RICE, 100)).kcal - valuesOf(meal, mine).kcal;
    expect(Math.round(more)).toBe(72);
    expect(withServings(mine, 2).amounts[RICE]).toBe(160);
  });
});
