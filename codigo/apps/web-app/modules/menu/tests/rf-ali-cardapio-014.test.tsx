// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, mealNames, renderMenu, words } from './harness.tsx';
import { forgetUnits, useUnits } from './units.ts';

const SATURDAY = '2026-12-12';
const lunch = `/menu/meal?date=${SATURDAY}&meal=lunch`;
const RICE = 'alimento-arroz-branco-cru';
const notes = () => [...document.querySelectorAll('.mfp-meal-card')].map((card) => [card.querySelector('.mfp-meal-card__name')!.textContent, card.querySelector('.mfp-meal-card__note')?.textContent ?? null]);
const panel = () => screen.findByRole('region', { name: 'Ingredientes flexíveis' });
const rice = (member: string) => screen.getByRole<HTMLInputElement>('textbox', { name: `Arroz branco cru para ${member}, em gramas` });

afterEach(forgetUnits);

describe('RF-ALI-CARDAPIO-014 Ajustar os ingredientes flexíveis à meta de cada membro', () => {
  it('[RF-ALI-CARDAPIO-014] C07 Ver as próprias quantidades: só nas refeições ajustadas, na semana e em Hoje', async () => {
    await renderMenu('/menu', { persona: 'flexible' });
    await screen.findByText('Para você: 60 g de arroz branco cru');
    expect(notes()).toEqual([
      ['Pão com ovos mexidos', 'Para você: 150 g de pão francês'],
      ['Frango ao curry com arroz', 'Para você: 60 g de arroz branco cru'],
      ['Iogurte com granola', null],
      ['Omelete de legumes', null],
    ]);
  });

  it('[RF-ALI-CARDAPIO-014] C07 Hoje mostra as mesmas quantidades', async () => {
    await renderMenu('/menu/today', { persona: 'flexible' });
    await screen.findByText('Para você: 150 g de pão francês');
    expect(notes().filter(([, note]) => note)).toHaveLength(2);
  });

  it('[RF-ALI-CARDAPIO-014] C08 Ver as quantidades de todos e o total a preparar', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    const text = words(await panel());
    expect(text).toContain('Em gramas, ajustados à meta de cada um. Mudar aqui recalcula a cobertura do dia.');
    expect(text).toContain('Arroz branco cru Na receita: 46 g por porção');
    expect(['Você', 'Marina', 'Lia'].map((m) => rice(m).value)).toEqual(['60', '60', '46']);
    expect(text).toContain('Preparar 166 g no total');
    expect(text).toContain('Peito de frango Na receita: 125 g por porção');
    expect(text).toContain('Preparar 375 g no total');
  });

  it('[RF-ALI-CARDAPIO-014] C09 Mudar uma quantidade à mão: envia só ela, o total muda e a quantidade fica como manual', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    await panel();
    fireEvent.change(rice('Marina'), { target: { value: '50' } });
    expect(words(await panel())).toContain('Preparar 156 g no total');
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: 'marina', foodId: RICE, amount: 50 }] });
    expect(await screen.findByText('Refeição salva.')).toBeTruthy();
    await click('Ajustar Frango ao curry com arroz').catch(async () => fireEvent.click(await screen.findByRole('link', { name: 'Ajustar Frango ao curry com arroz' })));
    await panel();
    expect(rice('Marina').value).toBe('50');
    expect(within(rice('Marina').closest('.mfp-field')!).getByText('ajustada à mão')).toBeTruthy();
    expect(within(rice('Você').closest('.mfp-field')!).queryByText('ajustada à mão')).toBeNull();
  });

  it('[RN-ALI-CARDAPIO-018] uma quantidade inválida impede salvar', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    await panel();
    fireEvent.change(rice('Lia'), { target: { value: 'abc' } });
    expect(screen.getByText('Informe uma quantidade, como 60.')).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Salvar' }).disabled).toBe(true);
  });

  it('[RN-ALI-CARDAPIO-018] trocar a receita tira o painel dos ingredientes da receita de antes', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    await panel();
    await click('Trocar a receita');
    fireEvent.click(await within(await screen.findByRole('dialog', { name: 'Escolher a receita' })).findByRole('button', { name: /^Salada de grão-de-bico/ }));
    await waitFor(() => expect(mealNames()).toEqual(['Salada de grão-de-bico']));
    expect(screen.queryByRole('region', { name: 'Ingredientes flexíveis' })).toBeNull();
  });

  it('[RN-ALI-ALIMENTO-011] em onças, mostra e guarda a quantidade convertida', async () => {
    await useUnits();
    const h = await renderMenu(lunch, { persona: 'flexible' });
    expect(words(await panel())).toContain('Em onças, ajustados à meta de cada um.');
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Arroz branco cru para Marina, em onças' });
    expect(field.value).toBe('2,1');
    fireEvent.change(field, { target: { value: '2' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalled());
    expect(h.calls.updateMeal.mock.calls[0]![2].ingredientAmounts).toEqual([{ memberId: 'marina', foodId: RICE, amount: 56.7 }]);
  });

  it('[RN-ALI-CARDAPIO-018] em onças, o limite vale para os gramas que o serviço guarda', async () => {
    await useUnits();
    await renderMenu(lunch, { persona: 'flexible' });
    await panel();
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Arroz branco cru para Marina, em onças' });
    const save = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Salvar' });
    fireEvent.change(field, { target: { value: '400' } });
    expect(screen.getByText('Informe uma quantidade, como 60.')).toBeTruthy();
    expect(save().disabled).toBe(true);
    fireEvent.change(field, { target: { value: '352' } });
    expect(save().disabled).toBe(false);
  });

  it('[RN-ALI-ALIMENTO-011] as unidades que chegam com a tela aberta mudam o painel na hora, e 50 g digitados não viram 50 onças', async () => {
    await renderMenu(lunch, { persona: 'flexible' });
    expect(words(await panel())).toContain('Em gramas');
    fireEvent.change(rice('Marina'), { target: { value: '50' } });
    await act(() => useUnits());
    expect(words(await panel())).toContain('Em onças');
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Arroz branco cru para Marina, em onças' }).value).toBe('2,1');
  });

  it('[RN-ALI-CARDAPIO-018] mil gramas ou mais aparecem no campo sem o ponto de milhar, que seria lido como decimal', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    await panel();
    fireEvent.change(rice('Marina'), { target: { value: '1250' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    fireEvent.click(await screen.findByRole('link', { name: 'Ajustar Frango ao curry com arroz' }));
    await panel();
    expect(rice('Marina').value).toBe('1250');
  });

  it('[RN-ALI-CARDAPIO-018] "1.500" digitado em português é 1500 (DEC-2011)', async () => {
    const h = await renderMenu(lunch, { persona: 'flexible' });
    await panel();
    fireEvent.change(rice('Marina'), { target: { value: '1.500' } });
    await click('Salvar');
    await waitFor(() => expect(h.calls.updateMeal).toHaveBeenCalledTimes(1));
    expect(h.calls.updateMeal.mock.calls[0]![2]).toEqual({ date: SATURDAY, meal: 'lunch', ingredientAmounts: [{ memberId: 'marina', foodId: RICE, amount: 1500 }] });
  });

  it('[RF-ALI-CARDAPIO-014] C11 Receita sem ingrediente flexível: as telas continuam como antes', async () => {
    await renderMenu(lunch);
    await screen.findByRole('region', { name: 'Porções' });
    expect(screen.queryByRole('region', { name: 'Ingredientes flexíveis' })).toBeNull();
    expect(document.querySelector('.mfp-meal-card__note')).toBeNull();
  });
});
