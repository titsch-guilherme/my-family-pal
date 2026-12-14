import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-008 Código de barras não encontrado', () => {
  it('[RF-ALI-ALIMENTO-008] C01 Código desconhecido', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '0000000000000' })).body).toEqual({ foodId: null, canCreate: true });
    expect((await h.get(PEOPLE.lia, 'LookupFoodByBarcode', { barcode: '0000000000000' })).body).toEqual({ foodId: null, canCreate: false });
  });
});
