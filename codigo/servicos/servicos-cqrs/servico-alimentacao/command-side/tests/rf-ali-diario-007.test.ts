import { describe, expect, it } from 'vitest';
import { dayEntries, logBody } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const quick = (kcal: number, extra: object = {}) => ({ kind: 'quick', quick: { kcal, proteinG: 0, carbsG: 0, fatG: 0, ...extra } });

describe('RF-ALI-DIARIO-007 Registrar calorias rápidas', () => {
  it('[RF-ALI-DIARIO-007] C01 Calorias rápidas', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody([{ ...quick(250), quickName: 'Café na padaria' }], { meal: 'afternoon_snack' }));
    await h.ok(PEOPLE.marina, 'LogFood', logBody([quick(120)], { meal: 'afternoon_snack' }));
    expect(dayEntries(h, MEMBERS.marina)).toEqual([
      expect.objectContaining({ kind: 'quick', name: 'Café na padaria', quantity: null, measureName: null, values: { kcal: 250, proteinG: 0, carbsG: 0, fatG: 0 } }),
      expect.objectContaining({ kind: 'quick', name: 'Calorias rápidas', values: expect.objectContaining({ kcal: 120 }) }),
    ]);
  });

  it('[RF-ALI-DIARIO-007] C02 Com macros', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody([quick(250, { proteinG: 8 })]));
    expect(dayEntries(h, MEMBERS.marina)[0]).toMatchObject({ values: { kcal: 250, proteinG: 8 } });
    const bad = await h.send(PEOPLE.marina, 'LogFood', logBody([quick(250, { fatG: 600 })]));
    expect(bad.body.code).toBe('invalid-quick-macro');
  });

  it('[RF-ALI-DIARIO-007] C03 Valor fora do limite', async () => {
    const h = await makeHarness();
    for (const kcal of [0, 5001, 12.5]) {
      const r = await h.send(PEOPLE.marina, 'LogFood', logBody([quick(kcal)]));
      expect(r.status).toBe(422);
      expect(r.body.code).toBe('invalid-quick-kcal');
    }
    expect(dayEntries(h, MEMBERS.marina)).toEqual([]);
  });
});
