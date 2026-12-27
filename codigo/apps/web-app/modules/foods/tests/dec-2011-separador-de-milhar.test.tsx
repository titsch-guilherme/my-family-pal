// @vitest-environment jsdom
// DEC-2011: "1.500" typed in Portuguese is 1500 in every number field, not only in the quantities (whose tests are with
// their RFs).
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { click, extraFood, family, formReady, renderFoods, type as fill } from './harness.tsx';
import { createFakeFoodsState } from '../src/adapters/outbound/fake-foods-gateway.ts';

afterEach(() => {
  cleanup();
  document.documentElement.lang = 'pt-BR';
});

const type = async (name: RegExp, value: string) => fireEvent.change(await screen.findByRole('textbox', { name }), { target: { value } });

describe('DEC-2011 separador de milhar digitado', () => {
  it('[DEC-2011] calorias rápidas: "1.200" registra 1200 kcal', async () => {
    const h = await renderFoods('/diary/add?meal=dinner');
    fireEvent.click(await screen.findByRole('button', { name: 'Calorias rápidas' }));
    await type(/^Calorias/, '1.200');
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1].items[0]).toMatchObject({ quick: { kcal: 1200 } });
  });

  it('[DEC-2011] cadastro pela porção do rótulo: "1.000" g é 1000 g', async () => {
    const h = await renderFoods('/foods/new');
    await formReady();
    fill('Nome', 'Caldo da vó');
    fireEvent.click(screen.getByRole('radio', { name: 'Por porção do rótulo' }));
    fill('Porção do rótulo', '1.000');
    fill('Calorias', '1.350');
    fill('Proteína', '30');
    fill('Carboidrato', '200');
    fill('Gordura', '50');
    await click('Salvar');
    await waitFor(() => expect(family(h.state, 'Caldo da vó')).toBeTruthy());
    expect(family(h.state, 'Caldo da vó')!.per100).toEqual({ kcal: 135, proteinG: 3, carbsG: 20, fatG: 5 });
  });

  it('[DEC-2011] medida do alimento: "1.200" g é 1200 g', async () => {
    const h = await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures');
    await formReady();
    fireEvent.change(screen.getByLabelText('Medida'), { target: { value: 'slice' } });
    fill('Equivale a', '1.200');
    await click('Adicionar medida');
    await waitFor(() => expect(family(h.state, 'Pão de queijo da vó')!.measures.some((m) => m.baseAmount === 1200)).toBe(true));
  });

  it('[DEC-2011] meta por calorias: "2.000" são 2000 kcal', async () => {
    const h = await renderFoods('/diary/targets/edit?member=marina');
    await screen.findByRole('button', { name: 'Salvar' });
    fireEvent.click(screen.getByRole('radio', { name: 'Calorias e %' }));
    await type(/^Calorias por dia/, '2.000');
    await type(/^Carboidrato/, '50');
    await type(/^Proteína/, '20');
    await type(/^Gordura/, '30');
    await click('Salvar');
    await waitFor(() => expect(h.calls.setMemberMacroTargets).toHaveBeenCalled());
    expect(h.calls.setMemberMacroTargets.mock.calls[0]![2]).toMatchObject({ mode: 'percent', kcal: 2000 });
  });

  it.each([
    ['pt-BR', '1,125', /^Proteína/, 'Salvar'],
    ['en-US', '1.125', /^Protein/, 'Save'],
  ])('[DEC-2011] em %s, o app escreve 1,125 g no campo com a marca decimal do idioma, e salvar mantém o valor', async (lang, text, protein, save) => {
    document.documentElement.lang = lang;
    const state = createFakeFoodsState();
    state.family.push(extraFood({ foodId: 'broa', name: 'Broa da feira', per100: { kcal: 40, proteinG: 1.125, carbsG: 5, fatG: 1 } }));
    const h = await renderFoods('/foods/broa/edit', { state });
    expect(((await screen.findByRole('textbox', { name: protein })) as HTMLInputElement).value).toBe(text);
    fireEvent.click(screen.getByRole('button', { name: save }));
    await waitFor(() => expect(h.calls.updateFood).toHaveBeenCalled());
    expect(JSON.stringify(h.calls.updateFood.mock.calls[0])).not.toContain('1125');
  });
});
