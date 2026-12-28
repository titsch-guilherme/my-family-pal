// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { amountField, dishName, ofEach, pickPerson, typeIn } from './adjust-steps.ts';
import { click, renderMenu, words } from './harness.tsx';
import { forgetUnits, useUnits } from './units.ts';

const SATURDAY = '2026-12-12';
const lunch = `/menu/meal?date=${SATURDAY}&meal=lunch`;
const RICE = 'alimento-arroz-branco-cru';
const notes = () => [...document.querySelectorAll('.mfp-meal-card')].map((card) => [card.querySelector('.mfp-meal-card__name')!.textContent, card.querySelector('.mfp-meal-card__note')?.textContent ?? null]);
const panel = () => screen.findByRole('region', { name: 'Quantidade' });
const rice = () => amountField('Arroz branco cru, em gramas');
const chicken = () => amountField('Peito de frango, em gramas');
/** Rice of the member, already on screen. */
const riceOf = async (member: string) => {
  await pickPerson(member);
  return rice();
};

afterEach(forgetUnits);

describe('RF-ALI-CARDAPIO-014 Ajustar os ingredientes flexíveis à meta de cada membro', () => {
  it('[RF-ALI-CARDAPIO-014] C07 Ver as próprias quantidades: só nas refeições ajustadas, na semana e em Hoje', async () => {
    await renderMenu('/menu', { persona: 'flexible' });
    await screen.findByText('Para você: 80 g de arroz branco cru');
    expect(notes()).toEqual([
      ['Pão com ovos mexidos', 'Para você: 100 g de pão francês'],
      ['Frango ao curry com arroz', 'Para você: 80 g de arroz branco cru'],
      ['Iogurte com granola', null],
      ['Omelete de legumes', null],
    ]);
  });

  it('[RF-ALI-CARDAPIO-014] C07 Hoje mostra as mesmas quantidades', async () => {
    await renderMenu('/menu/today', { persona: 'flexible' });
    await screen.findByText('Para você: 100 g de pão francês');
    expect(notes().filter(([, note]) => note)).toHaveLength(2);
  });

  it('[RF-ALI-CARDAPIO-014] C08 Ver as quantidades de todos e o total a preparar', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    const text = words(await panel());
    expect(text).toContain('Na receita: 46 g');
    expect(text).toContain('Preparar 186 g no total: Você 80 · Marina 60 · Lia 46');
    expect(text).toContain('Na receita: 125 g');
    expect(text).toContain('Preparar 375 g no total: Você 125 · Marina 125 · Lia 125');
    expect(await ofEach(['Você', 'Marina', 'Lia'], rice)).toEqual(['80', '60', '46']);
    expect((await chicken()).value).toBe('125');
  });

  it('[RF-ALI-CARDAPIO-014] C09 Mudar uma quantidade à mão: envia só ela, o total muda e a quantidade fica como manual', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await riceOf('Marina'), '50');
    expect(words(await panel())).toContain('Preparar 176 g no total: Você 80 · Marina 50 · Lia 46');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: 'marina', foodId: RICE, amount: 50 }] });
    expect(await screen.findByText('Refeição salva.')).toBeTruthy();
    fireEvent.click(await screen.findByRole('link', { name: 'Ajustar Frango ao curry com arroz' }));
    expect((await riceOf('Marina')).value).toBe('50');
    expect(screen.getByRole('button', { name: 'Voltar ao calculado' })).toBeTruthy();
    await pickPerson('Você');
    expect(screen.queryByRole('button', { name: 'Voltar ao calculado' })).toBeNull();
  });

  it('[RN-ALI-CARDAPIO-018] o que não dá para ler não muda a quantidade', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    const field = await riceOf('Lia');
    fireEvent.change(field, { target: { value: 'abc' } });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(words(await panel())).toContain('Lia 46');
    fireEvent.blur(field);
    expect(field.value).toBe('46');
  });

  it('[RN-ALI-CARDAPIO-018] trocar a receita tira as barras dos ingredientes da receita de antes', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    await rice();
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Salada de grão-de-bico/ }));
    await waitFor(() => expect(dishName()).toBe('Salada de grão-de-bico'));
    expect(screen.queryByRole('textbox', { name: /^Arroz/ })).toBeNull();
    expect(screen.getAllByRole('slider')).toHaveLength(1);
  });

  it('[RN-ALI-ALIMENTO-011] em onças, mostra e guarda a quantidade convertida', async () => {
    await useUnits();
    const h = await renderMenu(lunch, { persona: 'flexible' });
    await pickPerson('Marina');
    const field = await amountField('Arroz branco cru, em onças');
    expect(field.value).toBe('2,1');
    typeIn(field, '2');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    expect(h.calls.updateMeal.mock.calls[0]![2].ingredientAmounts).toEqual([{ memberId: 'marina', foodId: RICE, amount: 56.7 }]);
  });

  it('[RN-ALI-CARDAPIO-018] em onças, o limite vale para os gramas que o serviço guarda', async () => {
    await useUnits();
    await renderMenu(lunch, { persona: 'flexible' });
    const field = await amountField('Arroz branco cru, em onças');
    fireEvent.change(field, { target: { value: '400' } });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(field, { target: { value: '352' } });
    expect(field.getAttribute('aria-invalid')).toBeNull();
  });

  it('[RN-ALI-ALIMENTO-011] as unidades que chegam com a tela aberta mudam as barras na hora, e 50 g digitados não viram 50 onças', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await riceOf('Marina'), '50');
    await act(() => useUnits());
    expect((await amountField('Arroz branco cru, em onças')).value).toBe('1,8');
  });

  it('[RN-ALI-CARDAPIO-018] mil gramas ou mais aparecem no campo sem o ponto de milhar, que seria lido como decimal', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await riceOf('Marina'), '1250');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    fireEvent.click(await screen.findByRole('link', { name: 'Ajustar Frango ao curry com arroz' }));
    expect((await riceOf('Marina')).value).toBe('1250');
  });

  it('[RN-ALI-CARDAPIO-018] "1.500" digitado em português é 1500 (DEC-2011)', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    typeIn(await riceOf('Marina'), '1.500');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: 'marina', foodId: RICE, amount: 1500 }] });
  });

  it('[RF-ALI-CARDAPIO-014] C11 Receita sem ingrediente flexível: as telas continuam como antes', async () => {
    await renderMenu(lunch);
    await panel();
    expect(screen.getAllByRole('slider', { name: 'Porção' })).toHaveLength(1);
    expect(screen.getAllByRole('slider')).toHaveLength(1);
    expect(screen.queryByText('Os outros ingredientes seguem a porção.')).toBeNull();
    expect(document.querySelector('.mfp-meal-card__note')).toBeNull();
  });
});
