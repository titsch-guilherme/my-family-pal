// The targets, the restrictions and the diary of a member for the operators (RF-BKO-API-005): hidden until revealed.
import AdminGetDietaryRestrictions from '@mfp/contracts/nutrition/admin/queries/AdminGetDietaryRestrictions.v1.json' with { type: 'json' };
import AdminGetFoodDiary from '@mfp/contracts/nutrition/admin/queries/AdminGetFoodDiary.v1.json' with { type: 'json' };
import AdminGetMemberMacroTargets from '@mfp/contracts/nutrition/admin/queries/AdminGetMemberMacroTargets.v1.json' with { type: 'json' };
import { describe, expect, it, vi } from 'vitest';
import type { MirroredKind } from '../src/ports/read-model.ts';
import { REASON, makeAdminHarness } from './admin-helpers.ts';
import { FAMILY, MEMBERS, NOW, PEOPLE } from './helpers.ts';

const DAY = '2026-12-08';
const GRAMS = { kcal: null, proteinG: 110, carbsG: 200, fatG: 60, mode: 'grams', percent: null, origin: 'manual' };
const QUERIES = [
  [AdminGetMemberMacroTargets, 'GetMemberMacroTargets', { includeHistory: 'true' }],
  [AdminGetDietaryRestrictions, 'GetDietaryRestrictions', {}],
  [AdminGetFoodDiary, 'GetFoodDiary', { date: DAY }],
] as const;

const setup = async () => {
  const h = await makeAdminHarness();
  const put = (kind: MirroredKind, id: string, data: object) => h.views.putRecordIfNewer({ familyId: FAMILY, kind, id, version: 1, data });
  for (const memberId of [MEMBERS.marina, MEMBERS.theo]) {
    const change = { familyId: FAMILY, memberId, targets: GRAMS, changedBy: 'mfp-team', changedAt: '2026-12-07T10:00:00.000Z' };
    await put('targets', memberId, change);
    await put('targetsversion', `${memberId}#${change.changedAt}#E1`, change);
    await put('restrictions', memberId, { diet: 'vegetarian', restrictions: ['lactose-free'], excludedAllergens: ['milk'] });
  }
  const reveal = (operatorId: string, memberId: string, minutes = 30) =>
    h.views.putReveal({ familyId: FAMILY, memberId, operatorId, revealedUntil: new Date(NOW.getTime() + minutes * 60_000).toISOString() });
  return { ...h, reveal };
};

describe('management queries of the data of a member', () => {
  it.each(QUERIES)('[RF-BKO-API-005] %# is hidden without a reveal, and not even read', async (contract, _name, params) => {
    const { ask, reveal, views } = await setup();
    await reveal('rafa', MEMBERS.marina);
    await reveal('bia', MEMBERS.theo);
    await reveal('bia', MEMBERS.marina, 0);
    await reveal('leo', MEMBERS.marina);
    const reads = [vi.spyOn(views, 'getRecord'), vi.spyOn(views, 'listRecords')];
    const of = { ...params, memberId: MEMBERS.marina };
    expect(await ask(contract, of, { as: 'bia' })).toEqual({ status: 200, body: { hidden: true, reveal: { command: 'CMD-AdminRevealSensitiveData', memberId: MEMBERS.marina } } });
    // Who only reads can never reveal, so nothing says how.
    expect(await ask(contract, of, { as: 'leo' })).toEqual({ status: 200, body: { hidden: true } });
    for (const read of reads) expect(read).not.toHaveBeenCalled();
  });

  it.each(QUERIES)('[RF-BKO-API-005] %# answers what the app answers while it is revealed, of a dependent too', async (contract, name, params) => {
    const { ask, get, reveal, trail } = await setup();
    for (const memberId of [MEMBERS.marina, MEMBERS.theo]) {
      await reveal('bia', memberId);
      const { status, body } = await ask(contract, { ...params, memberId }, { as: 'bia' });
      expect(status, JSON.stringify(body)).toBe(200);
      expect(body).not.toHaveProperty('hidden');
      expect(body).toEqual((await get(PEOPLE.marina, name, { ...params, memberId })).body);
      expect(trail.records.at(-1)).toMatchObject({ operation: contract.title, target: { type: 'member', id: memberId }, familyId: FAMILY, reason: REASON, result: 'done' });
    }
  });

  it('shows the team as the author in the history of the targets', async () => {
    const { get } = await setup();
    expect((await get(PEOPLE.marina, 'GetMemberMacroTargets', { memberId: MEMBERS.marina, includeHistory: 'true' })).body).toMatchObject({ history: [{ changedBy: 'Equipe My Family Pal' }] });
  });

  it('waits for a version, and answers 404 for who is not in the family', async () => {
    const { ask, reveal } = await setup();
    await reveal('bia', MEMBERS.marina);
    expect(await ask(AdminGetMemberMacroTargets, { memberId: MEMBERS.marina, minVersion: '2' }, { as: 'bia' })).toMatchObject({ status: 409, body: { code: 'projection-behind' } });
    expect(await ask(AdminGetFoodDiary, { memberId: 'nobody', date: DAY }, { as: 'bia' })).toMatchObject({ status: 404, body: { code: 'member-not-found' } });
    expect(await ask(AdminGetFoodDiary, { memberId: MEMBERS.marina, date: DAY, familyId: 'nope' }, { as: 'bia' })).toMatchObject({ status: 404, body: { code: 'family-not-found' } });
  });
});
