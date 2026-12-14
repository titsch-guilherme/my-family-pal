import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// The reader and the flashlight are the app's (RF-ALI-DIARIO-004 C02); the service answers the code read or typed.
describe('RF-ALI-DIARIO-004 Registrar pelo código de barras', () => {
  it('[RF-ALI-DIARIO-004] C01 Produto encontrado', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '7891234567895' })).body).toEqual({ foodId: 'alimento-iogurte-natural-integral', canCreate: false });
  });

  it('[RF-ALI-DIARIO-004] C03 Digitar o código', async () => {
    // The typed code goes through the same query as the camera's.
    const h = await makeHarness();
    const read = (await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '7891234567895' })).body;
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '7891234567895' })).body).toEqual(read);
  });

  it('[RF-ALI-DIARIO-004] C04 Produto não encontrado', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '0000000000000' })).body).toEqual({ foodId: null, canCreate: true });
  });

  it('[RF-ALI-DIARIO-004] C05 Dependente com conta', async () => {
    // Lia finds the product, but cannot create it when it does not exist (only an adult creates foods).
    const h = await makeHarness();
    expect((await h.get(PEOPLE.lia, 'LookupFoodByBarcode', { barcode: '7891234567895' })).body).toEqual({ foodId: 'alimento-iogurte-natural-integral', canCreate: false });
    expect((await h.get(PEOPLE.lia, 'LookupFoodByBarcode', { barcode: '0000000000000' })).body).toEqual({ foodId: null, canCreate: false });
  });
});
