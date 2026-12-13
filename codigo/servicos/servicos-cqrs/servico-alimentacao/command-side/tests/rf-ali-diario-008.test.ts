import { describe, expect, it } from 'vitest';
import { ARROZ, dayEntries, logBody } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const logRice = async (h: Awaited<ReturnType<typeof makeHarness>>, quantity = 2) =>
  (await h.ok<{ entryIds: string[] }>(PEOPLE.marina, 'LogFood', logBody([{ kind: 'food', foodId: ARROZ, measureId: 'medida-escumadeira', quantity }]))).entryIds[0] as string;

describe('RF-ALI-DIARIO-008 Editar e remover um registro', () => {
  it('[RF-ALI-DIARIO-008] C01 Editar a quantidade', async () => {
    const h = await makeHarness();
    const entryId = await logRice(h);
    await h.ok(PEOPLE.marina, 'UpdateDiaryEntry', { familyId: FAMILY, entryId, quantity: 1 });
    expect(dayEntries(h, MEMBERS.marina)).toEqual([expect.objectContaining({ entryId, quantity: 1, baseAmount: 90, values: { kcal: 115.2, proteinG: 2.3, carbsG: 25.2, fatG: 0.2 }, version: 2 })]);
    // Outra medida, recalculada do que foi copiado no registro (RN-ALI-DIARIO-006).
    await h.ok(PEOPLE.marina, 'UpdateDiaryEntry', { familyId: FAMILY, entryId, measureId: 'gram', quantity: 50 });
    expect(dayEntries(h, MEMBERS.marina)[0]).toMatchObject({ measureName: 'gram', baseAmount: 50, values: { kcal: 64 } });
    expect(h.eventTypes()).toEqual(['DiaryEntriesLogged', 'DiaryEntryUpdated', 'DiaryEntryUpdated']);
  });

  it('[RF-ALI-DIARIO-008] C02 Mover para outra refeição', async () => {
    const h = await makeHarness();
    const entryId = await logRice(h);
    await h.ok(PEOPLE.marina, 'UpdateDiaryEntry', { familyId: FAMILY, entryId, meal: 'afternoon_snack' });
    expect(dayEntries(h, MEMBERS.marina)).toEqual([expect.objectContaining({ entryId, meal: 'afternoon_snack', quantity: 2 })]);
  });

  it('[RF-ALI-DIARIO-008] C03 Remover', async () => {
    const h = await makeHarness();
    const entryId = await logRice(h);
    await h.ok(PEOPLE.marina, 'DeleteDiaryEntry', { familyId: FAMILY, entryId });
    expect(dayEntries(h, MEMBERS.marina)).toEqual([]);
    expect(h.store.records.size).toBe(0);
    expect(h.store.outbox.at(-1)).toMatchObject({ type: 'mfp.nutrition.DiaryEntryDeleted.v1', data: { memberId: MEMBERS.marina, entryId } });
    // "Desfazer" registra o mesmo item de novo; apagar de novo é 404.
    const again = await h.send(PEOPLE.marina, 'DeleteDiaryEntry', { familyId: FAMILY, entryId });
    expect(again.status).toBe(404);
    expect(again.body.code).toBe('entry-not-found');
  });

  it('[RF-ALI-DIARIO-008] calorias rápidas mudam só de refeição; o dependente não mexe no diário de outro', async () => {
    const h = await makeHarness();
    const { entryIds } = await h.ok<{ entryIds: string[] }>(PEOPLE.marina, 'LogFood', logBody([{ kind: 'quick', quick: { kcal: 200, proteinG: 0, carbsG: 0, fatG: 0 } }]));
    const r = await h.send(PEOPLE.marina, 'UpdateDiaryEntry', { familyId: FAMILY, entryId: entryIds[0], quantity: 2 });
    expect(r.body.code).toBe('not-editable');
    const lia = await h.send(PEOPLE.lia, 'DeleteDiaryEntry', { familyId: FAMILY, entryId: entryIds[0] });
    expect(lia.status).toBe(403);
    expect(lia.body.code).toBe('dependent-own-data-only');
  });
});
