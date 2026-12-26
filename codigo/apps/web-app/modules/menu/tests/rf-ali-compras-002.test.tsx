// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { shoppingAmount } from '../src/adapters/inbound/ui/format.ts';
import { click, NEXT_WEEK, renderMenu } from './harness.tsx';
import { stateWithDraft } from './menu-steps.ts';
import { toBuy } from './shopping-steps.ts';
import { forgetUnits, useUnits } from './units.ts';

describe('RF-ALI-COMPRAS-002 Receber na lista os ingredientes do cardápio aprovado', () => {
  afterEach(forgetUnits);

  it('[RF-ALI-COMPRAS-002] C01 Aprovar o cardápio preenche a lista: "Ver lista" abre os itens com a quantidade para comprar', async () => {
    const h = await renderMenu(`/menu?week=${NEXT_WEEK}`, { state: await stateWithDraft() });
    await click('Aprovar');
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Aprovar' }));
    await click('Ver lista');
    expect(h.location()).toBe('/menu/shopping');
    expect(await toBuy()).toEqual([
      'Parmesão',
      'Papel-toalha',
      'Cebola · 2 grandes',
      'Arroz branco cru · 325 g',
      'Creme de leite · 350 g',
      'Peito de frango · 875 g',
      'Azeite · 25 g',
      'Curry em pó · 15 g',
      'Leite de coco · 350 mL',
    ]);
  });

  it('[RF-ALI-COMPRAS-002] C06 Unidade configurada no app: em oz e fl oz, e a medida própria do alimento não muda', async () => {
    await useUnits();
    await renderMenu('/menu/shopping');
    expect(await toBuy()).toEqual(expect.arrayContaining(['Peito de frango · 30,9 oz', 'Leite de coco · 11,9 fl oz', 'Cebola · 2 grandes']));
  });

  it('[RF-ALI-COMPRAS-002] arredonda para cima: múltiplo de 5, kg e L a partir de 1.000, e a medida própria no inteiro', () => {
    const measure = (quantity: number, measureName: string) => shoppingAmount({ value: 100, unit: 'g', measure: { quantity, measureId: 'm', measureName } });
    expect(shoppingAmount({ value: 435.01, unit: 'g' })).toBe('440 g');
    expect(shoppingAmount({ value: 440, unit: 'g' })).toBe('440 g');
    expect(shoppingAmount({ value: 0.4, unit: 'g' })).toBe('5 g');
    expect(shoppingAmount({ value: 998, unit: 'g' })).toBe('1 kg');
    expect(shoppingAmount({ value: 1400, unit: 'g' })).toBe('1,4 kg');
    expect(shoppingAmount({ value: 1251, unit: 'mL' })).toBe('1,26 L');
    expect(measure(1, 'large')).toBe('1 grande');
    expect(measure(2.1, 'unit')).toBe('3 unidades');
    expect(measure(1.2, 'caixinha')).toBe('2 caixinhas');
    // An abbreviation stays as written (DIV-2035).
    expect(measure(2, 'un')).toBe('2 un');
    expect(measure(2, 'ovo')).toBe('2 ovos');
  });
});
