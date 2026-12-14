import { describe, expect, it } from 'vitest';
import { ARROZ, dayEntries, logBody } from './diary-helpers.ts';
import { MEMBERS, PEOPLE, makeHarness } from './helpers.ts';

const rice = [{ kind: 'food', foodId: ARROZ }];

describe('RF-ALI-DIARIO-011 Diário de outro membro (adulto e dependente)', () => {
  it('[RF-ALI-DIARIO-011] C01 Responsável registra para o dependente', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'LogFood', logBody(rice, { memberId: MEMBERS.lia, meal: 'lunch' }));
    expect(dayEntries(h, MEMBERS.lia)).toEqual([expect.objectContaining({ meal: 'lunch', recordedBy: MEMBERS.guilherme })]);
  });

  it('[RF-ALI-DIARIO-011] C02 Adulto vê o diário de outro adulto', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'LogFood', logBody(rice, { memberId: MEMBERS.marina }));
    expect(dayEntries(h, MEMBERS.marina)).toEqual([expect.objectContaining({ recordedBy: MEMBERS.guilherme })]);
  });

  it('[RF-ALI-DIARIO-011] C03 Dependente com conta vê só o próprio', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.lia, 'LogFood', logBody(rice, { memberId: MEMBERS.lia }));
    expect(dayEntries(h, MEMBERS.lia)).toEqual([expect.objectContaining({ recordedBy: MEMBERS.lia })]);
    for (const memberId of [MEMBERS.marina, MEMBERS.theo]) {
      const r = await h.send(PEOPLE.lia, 'LogFood', logBody(rice, { memberId }));
      expect(r.status).toBe(403);
      expect(r.body.code).toBe('dependent-own-data-only');
    }
  });

  it('[RF-ALI-DIARIO-011] C04 Outro adulto da família', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'LogFood', logBody(rice, { memberId: MEMBERS.lia }));
    await h.ok(PEOPLE.marina, 'LogFood', logBody(rice, { memberId: MEMBERS.theo }));
    expect(dayEntries(h, MEMBERS.lia)).toHaveLength(1);
    expect(dayEntries(h, MEMBERS.theo)).toHaveLength(1);
  });

  it('[RF-ALI-DIARIO-011] fora da família, membro removido e membro inexistente', async () => {
    const h = await makeHarness();
    expect((await h.send(PEOPLE.outsider, 'LogFood', logBody(rice))).body.code).toBe('not-a-family-member');
    expect((await h.send(PEOPLE.marina, 'LogFood', logBody(rice, { memberId: 'M-NINGUEM' }))).status).toBe(404);
    // A projeção decide na hora (DEC-070 item 5): removida, a Marina perde o acesso mesmo com o token ainda válido.
    const family = h.directory.families.get(h.directory.families.keys().next().value as string)!;
    h.directory.families.set(family.familyId, { ...family, members: family.members.map((m) => (m.memberId === MEMBERS.marina ? { ...m, status: 'removed' as const } : m)) });
    expect((await h.send(PEOPLE.marina, 'LogFood', logBody(rice, { memberId: MEMBERS.guilherme }))).status).toBe(403);
  });

  it('[RF-ALI-DIARIO-011] data futura não é diário (o futuro mostra o planejado)', async () => {
    const h = await makeHarness();
    const r = await h.send(PEOPLE.marina, 'LogFood', logBody(rice, { date: '2026-12-10' }));
    expect(r.body.code).toBe('future-date');
  });
});
