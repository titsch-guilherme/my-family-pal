import { describe, expect, it } from 'vitest';
import { PEOPLE, familyFood, makeHarness } from './helpers.ts';

describe('RF-ALI-ALIMENTO-002 Buscar alimento por código de barras', () => {
  it('[RF-ALI-ALIMENTO-002] C01 Produto encontrado pela câmera', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '7891234567895' })).body).toEqual({ foodId: 'alimento-iogurte-natural-integral', canCreate: false });
  });

  it('[RF-ALI-ALIMENTO-002] C02 Código digitado', async () => {
    // O catálogo da família vem antes do base (RN-ALI-ALIMENTO-006).
    const h = await makeHarness([familyFood({ foodId: 'F-IOG', barcode: '7891234567895', fromBaseFoodId: 'alimento-iogurte-natural-integral' })]);
    expect((await h.get(PEOPLE.lia, 'LookupFoodByBarcode', { barcode: '7891234567895' })).body).toEqual({ foodId: 'F-IOG', canCreate: false });
  });

  it('[RF-ALI-ALIMENTO-002] C03 Acesso à câmera negado', async () => {
    // Sem câmera o código é digitado: a mesma consulta atende (a permissão é da interface).
    const h = await makeHarness();
    expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode: '7891234567895' })).status).toBe(200);
  });

  it('[RF-ALI-ALIMENTO-002] C04 Código inválido', async () => {
    const h = await makeHarness();
    for (const barcode of ['1234567', '123456789012345', '78912345abc95']) {
      expect((await h.get(PEOPLE.marina, 'LookupFoodByBarcode', { barcode })).status).toBe(400);
    }
  });
});
