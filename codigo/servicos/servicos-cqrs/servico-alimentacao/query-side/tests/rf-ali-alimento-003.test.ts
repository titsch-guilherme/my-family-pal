import { describe, expect, it } from 'vitest';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-003 Ver detalhes do alimento', () => {
  it('[RF-ALI-ALIMENTO-003] C01 Detalhes', async () => {
    const h = await makeHarness();
    const { status, body } = await h.get(PEOPLE.marina, 'GetFood', { foodId: 'alimento-iogurte-natural-integral' });
    expect(status).toBe(200);
    expect(body).toMatchObject({
      source: 'base',
      name: 'Iogurte natural integral',
      state: 'solid',
      category: 'dairy',
      per100: { kcal: 61, proteinG: 3.5, carbsG: 4.7, fatG: 2.9 },
      measures: [{ measureId: 'medida-pote', name: 'pote', baseAmount: 170 }, {}, {}],
      allergens: ['milk'],
      verified: true,
    });
    expect((await h.get(PEOPLE.marina, 'GetFood', { foodId: 'nada' })).status).toBe(404);
  });

  it('[RF-ALI-ALIMENTO-003] C02 Dependente com conta vinculada', async () => {
    const h = await makeHarness([familyFood()]);
    const { status, body } = await h.get(PEOPLE.lia, 'GetFood', { foodId: familyFood().foodId });
    expect(status).toBe(200);
    expect(body).toMatchObject({ source: 'family', name: 'Pão da padaria da esquina', createdBy: 'U-MARINA' });
  });
});

describe('QRY-GetFood medida padrão (code review do PR 67, B9)', () => {
  it('devolve defaultMeasureId em vez de o cliente supor a primeira medida', async () => {
    const h = await makeHarness();
    const { body } = await h.get(PEOPLE.marina, 'GetFood', { foodId: 'alimento-iogurte-natural-integral' });
    expect(body.defaultMeasureId).toBe('medida-pote');
  });
});
