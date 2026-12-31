import { describe, expect, it } from 'vitest';
import { ARROZ, dayEntries, logBody } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const BAKERY = { kind: 'quick', quickName: 'Café na padaria', quick: { kcal: 250, proteinG: 8, carbsG: 30, fatG: 0 } };

const logged = async (item: object = BAKERY) => {
  const h = await makeHarness();
  const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.marina, 'LogFood', logBody([item], { meal: 'afternoon_snack' }));
  const change = (changes: object) => h.send(PEOPLE.marina, 'UpdateDiaryEntry', { familyId: FAMILY, entryId: entryIds[0], ...changes });
  const entry = () => dayEntries(h, MEMBERS.marina)[0]!;
  return { h, change, entry, entryId: entryIds[0]! };
};

describe('RF-ALI-DIARIO-020 Alterar os valores de um registro de calorias rápidas', () => {
  it('[RF-ALI-DIARIO-020] C01 Mudar só as calorias', async () => {
    const { h, change, entry, entryId } = await logged();
    const before = entry();
    expect((await change({ quick: { kcal: 300 } })).status).toBeLessThan(300);
    expect(entry()).toMatchObject({ entryId, name: 'Café na padaria', meal: 'afternoon_snack', values: { kcal: 300, proteinG: 8, carbsG: 30, fatG: 0 }, recordedBy: before.recordedBy, recordedAt: before.recordedAt, date: before.date, version: 2 });
    expect(h.eventTypes()).toEqual(['DiaryEntriesLogged', 'DiaryEntryUpdated']);
  });

  it('[RF-ALI-DIARIO-020] C02 Mudar só um macro', async () => {
    const { change, entry } = await logged();
    await change({ quick: { proteinG: 12 } });
    expect(entry().values).toEqual({ kcal: 250, proteinG: 12, carbsG: 30, fatG: 0 });
    // The macros may be worth more than the calories: what was typed stays (ALI-P-85).
    await change({ quick: { fatG: 20 } });
    expect(entry().values).toEqual({ kcal: 250, proteinG: 12, carbsG: 30, fatG: 20 });
  });

  it('[RF-ALI-DIARIO-020] C03 Preencher ou apagar um macro', async () => {
    const { change, entry } = await logged({ kind: 'quick', quickName: 'Festa na escola', quick: { kcal: 200, proteinG: 0, carbsG: 0, fatG: 0 } });
    await change({ quick: { fatG: 10 } });
    expect(entry().values).toEqual({ kcal: 200, proteinG: 0, carbsG: 0, fatG: 10 });
    await change({ quick: { fatG: 0 } });
    expect(entry().values).toEqual({ kcal: 200, proteinG: 0, carbsG: 0, fatG: 0 });
  });

  it('[RF-ALI-DIARIO-020] C04 Mudar a descrição', async () => {
    const { change, entry } = await logged();
    await change({ quickName: 'Lanche na padaria' });
    expect(entry()).toMatchObject({ name: 'Lanche na padaria', values: { kcal: 250, proteinG: 8 } });
    await change({ quickName: null });
    expect(entry().name).toBe('Calorias rápidas');
  });

  it('[RF-ALI-DIARIO-020] C06 Valor fora do limite ao alterar', async () => {
    const { change, entry } = await logged();
    for (const quick of [{ kcal: 0 }, { kcal: 5001 }, { kcal: 12.5 }, { proteinG: 501 }, { fatG: -1 }, {}]) {
      const r = await change({ quick, meal: 'dinner' });
      expect(r.status, JSON.stringify(quick)).toBeGreaterThanOrEqual(400);
    }
    expect(entry()).toMatchObject({ meal: 'afternoon_snack', version: 1, values: { kcal: 250, proteinG: 8, carbsG: 30, fatG: 0 } });
  });

  it('[RF-ALI-DIARIO-020] um alimento não muda pelos valores (RN-ALI-DIARIO-023)', async () => {
    const { change, entry } = await logged({ kind: 'food', foodId: ARROZ, measureId: 'gram', quantity: 100 });
    for (const changes of [{ quick: { kcal: 10 } }, { quickName: 'Arroz da casa' }]) expect((await change(changes)).body.code).toBe('not-quick-calories');
    expect(entry().version).toBe(1);
  });
});
