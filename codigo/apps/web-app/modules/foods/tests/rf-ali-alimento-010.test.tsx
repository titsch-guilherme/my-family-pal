// @vitest-environment jsdom
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { measureLabel } from '../src/adapters/inbound/ui/diary/diary-format.ts';
import { measureOption } from '../src/adapters/inbound/ui/diary/EditEntryPage.tsx';
import { measureName } from '../src/adapters/inbound/ui/format.ts';
import { click, family, formReady, heading, renderFoods, type } from './harness.tsx';

afterEach(cleanup);

describe('RF-ALI-ALIMENTO-010 Medidas do alimento', () => {
  it('[RF-ALI-ALIMENTO-010] C01 Escolher a medida', async () => {
    await renderFoods('/foods/alimento-arroz-branco-cozido');
    await heading('Arroz branco cozido');
    const measures = within(screen.getByRole('radiogroup', { name: 'Medidas' }));
    expect(measures.getAllByRole('radio').map((r) => r.textContent)).toEqual(['1 escumadeira90 g', '1 colher de sopa25 g', '100 g128 kcal']);
    expect(measures.getByRole('radio', { name: /1 escumadeira/ }).getAttribute('aria-checked')).toBe('true');
  });

  it('[RF-ALI-ALIMENTO-010] C02 Medida de volume do catálogo', async () => {
    // A liquid offers the catalog's volume measures in "Quanto?": 2 × "colher de sopa (15 mL)" is 30 mL.
    const h = await renderFoods('/diary/add');
    await screen.findByLabelText('Buscar alimento ou receita');
    type('Buscar alimento ou receita', 'suco');
    const item = (await screen.findByText('Suco de laranja', { selector: '.mfp-food-item__name' })).closest('.mfp-food-item') as HTMLElement;
    fireEvent.click(within(item).getAllByRole('button')[0]!);
    const sheet = await screen.findByRole('textbox', { name: 'Quanto?' }).then(() => document.body);
    const measure = (await within(sheet).findByRole('combobox', { name: 'Medida' })) as HTMLSelectElement;
    const spoon = [...measure.options].find((o) => o.textContent === 'colher de sopa (15 mL)')!;
    expect(spoon).toBeTruthy();
    fireEvent.change(measure, { target: { value: spoon.value } });
    fireEvent.change(within(sheet).getByLabelText('Quanto?'), { target: { value: '2' } });
    // The line reads the measure in the language of the app, in the plural (DIV-2033).
    expect(within(sheet).getByText('2 colheres de sopa · 30 mL')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Registrar' }));
    await waitFor(() => expect(h.calls.logFood).toHaveBeenCalled());
    expect(h.calls.logFood.mock.calls[0]![1]).toMatchObject({ items: [{ kind: 'food', foodId: 'alimento-suco-de-laranja', quantity: 2, measureId: spoon.value }] });
  });

  it('[RF-ALI-ALIMENTO-010] C03 Adicionar uma medida a um alimento da família', async () => {
    const h = await renderFoods('/foods/alimento-pao-de-queijo-da-vo/measures');
    await formReady();
    expect(screen.getByText('Medidas do Pão de queijo da vó. Gramas sempre existem.')).toBeTruthy();
    const kind = screen.getByLabelText('Medida') as HTMLSelectElement;
    kind.value = 'slice';
    kind.dispatchEvent(new Event('change', { bubbles: true }));
    type('Equivale a', '40');
    await click('Adicionar medida');
    await waitFor(() => expect(family(h.state, 'Pão de queijo da vó')!.measures).toHaveLength(3));
    expect(await screen.findByText('1 fatia')).toBeTruthy();
    expect(screen.getAllByText('40 g').length).toBeGreaterThanOrEqual(2);
  });

  it('[RF-ALI-ALIMENTO-010] DIV-2033: the fluid ounce and the sizes take the plural of the language', () => {
    expect([1, 1.5, 2].map((q) => measureLabel('fluid-ounce', q))).toEqual(['onça fluida', 'onça fluida', 'onças fluidas']);
    expect(measureLabel('large', 2)).toBe('grandes');
    document.documentElement.lang = 'en-US';
    expect([1, 2].map((q) => measureLabel('fluid-ounce', q))).toEqual(['fluid ounce', 'fluid ounces']);
    expect(measureLabel('large', 2)).toBe('large');
    expect(measureLabel('slice', 2)).toBe('slices');
    document.documentElement.lang = 'pt-BR';
  });

  it('[RF-ALI-ALIMENTO-010] DIV-2224: the measure without a name is "porção" in the food and in "Quanto?"', () => {
    const portion = { measureId: 'medida-1', kind: 'serving' as const, baseAmount: 50 };
    expect(measureName(portion)).toBe('porção');
    expect(measureOption(portion, 'g')).toBe('porção (50 g)');
    expect(measureName({ ...portion, name: 'pote' })).toBe('pote');
  });
});
