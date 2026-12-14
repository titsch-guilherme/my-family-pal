import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

const SUCO = { familyId: FAMILY, name: 'Suco de uva integral', state: 'liquid', basis: { kind: 'per100' }, values: { kcal: 60, proteinG: 0.3, carbsG: 15, fatG: 0 }, measures: [{ kind: 'custom', name: 'copo', baseAmount: 200 }] };

describe('RF-ALI-ALIMENTO-011 Alimento líquido em mililitros', () => {
  it('[RF-ALI-ALIMENTO-011] C01 Cadastrar em mL', async () => {
    const h = await makeHarness();
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', SUCO);
    expect(h.food(foodId)).toMatchObject({ state: 'liquid', per100: { kcal: 60 }, measures: [{ name: 'copo', baseAmount: 200 }] });
  });

  it('[RF-ALI-ALIMENTO-011] C02 Unidade imperial', async () => {
    // A conversão de fl oz/oz é da interface; o serviço guarda sempre mL/g (RN-ALI-ALIMENTO-011).
    const h = await makeHarness();
    const flOz = Math.round(8 * 29.5735 * 100) / 100; // a interface arredonda a 0,01 mL, como o contrato pede
    const { foodId } = await h.ok<{ foodId: string }>(PEOPLE.marina, 'CreateFood', { ...SUCO, measures: [{ kind: 'custom', name: 'cup', baseAmount: flOz }] });
    expect(h.food(foodId)).toMatchObject({ measures: [{ baseAmount: 236.59 }] });
  });
});
