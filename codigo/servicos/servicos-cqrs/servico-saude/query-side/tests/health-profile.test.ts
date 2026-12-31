import { describe, expect, it } from 'vitest';
import { FAMILY, PEOPLE, THEO, cloudEvent, healthProfile, makeHarness } from './helpers.ts';

// QRY-GetHealthProfile (RN-SAU-PROGRESSO-011, DEC-121) and the family projection guards (B8).

const EMPTY = { sex: null, birthDate: null, heightCm: null, activityLevel: null, restingEnergyKcal: null, updatedAt: null };

describe('GetHealthProfile', () => {
  it('[RF-SAU-PROGRESSO-008] C02 Falta sexo ou data de nascimento: an empty profile answers null in every field', async () => {
    const h = await makeHarness();
    expect(await h.ok(PEOPLE.guilherme, 'GetHealthProfile', { memberId: 'guilherme' })).toEqual({ memberId: 'guilherme', ...EMPTY });
  });

  it('[RF-SAU-PROGRESSO-008] C03 Perfil de saúde já preenchido: the stored values, for the adult and the other adults', async () => {
    const h = await makeHarness();
    await h.save(healthProfile('guilherme', { sex: 'male', birthDate: '1996-03-14', heightCm: 178, activityLevel: 'moderate' }));
    const expected = { memberId: 'guilherme', sex: 'male', birthDate: '1996-03-14', heightCm: 178, activityLevel: 'moderate', restingEnergyKcal: null, updatedAt: '2026-12-08T10:00:00.000Z' };
    expect(await h.ok(PEOPLE.guilherme, 'GetHealthProfile', { memberId: 'guilherme' })).toEqual(expected);
    expect(await h.ok(PEOPLE.marina, 'GetHealthProfile', { memberId: 'guilherme' })).toEqual(expected);
  });

  it('dependents have no profile (422); a dependent never reads an adult profile; outsiders never read', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'GetHealthProfile', { memberId: THEO }, 422)).toBe('dependent-no-health-profile');
    expect(await h.refused(PEOPLE.lia, 'GetHealthProfile', { memberId: 'lia' }, 422)).toBe('dependent-no-health-profile');
    expect(await h.refused(PEOPLE.lia, 'GetHealthProfile', { memberId: 'guilherme' })).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.outsider, 'GetHealthProfile', { memberId: 'guilherme' })).toBe('not-a-family-member');
  });

  it('the profile leaves with the member: MemberRemoved removes its copy and the member is no longer found', async () => {
    const h = await makeHarness();
    await h.save(healthProfile('marina', { sex: 'female' }));
    await h.container.project(cloudEvent('mfp.family.MemberRemoved.v1', { memberId: 'marina', kind: 'adult' }, FAMILY, '2026-12-08T11:00:00.000Z'));
    expect(await h.read.get(FAMILY, 'PROFILE', 'marina')).toBeUndefined();
    expect(await h.refused(PEOPLE.guilherme, 'GetHealthProfile', { memberId: 'marina' }, 404)).toBe('member-not-found');
    // A late copy of the profile never brings it back.
    await h.save(healthProfile('marina', { sex: 'female' }));
    expect(await h.read.get(FAMILY, 'PROFILE', 'marina')).toBeUndefined();
  });

  it('the last member leaves and the family goes with them: the profile is removed whichever of the two events comes first', async () => {
    const left = cloudEvent('mfp.family.MemberLeft.v1', { memberId: 'marina', kind: 'adult' }, FAMILY, '2026-12-08T11:00:00.000Z');
    const deleted = cloudEvent('mfp.family.FamilyDeleted.v1', { familyId: FAMILY }, FAMILY, '2026-12-08T11:00:00.000Z');
    for (const events of [[left, deleted], [deleted, left]]) {
      const h = await makeHarness();
      await h.save(healthProfile('marina', { sex: 'female' }));
      for (const event of events) await h.container.project(event);
      expect(await h.read.get(FAMILY, 'PROFILE', 'marina')).toBeUndefined();
      expect(await h.read.getDirectory(FAMILY)).toBeUndefined();
    }
  });
});

describe('B8 removed-member tombstone', () => {
  it('B8 MemberRemoved before an older MemberJoined: the member stays removed', async () => {
    const h = await makeHarness();
    const family = (name: string, data: Record<string, unknown>, time: string) => h.container.project(cloudEvent(`mfp.family.${name}.v1`, data, 'F3', time));
    expect(await family('MemberRemoved', { memberId: 'ana', kind: 'adult' }, '2026-12-05T10:00:00.000Z')).toBe('applied');
    expect(await family('MemberJoined', { memberId: 'ana', kind: 'adult', role: 'member', userId: 'U-ANA' }, '2026-12-01T10:00:00.000Z')).toBe('ignored');
    const ana = (await h.read.getDirectory('F3'))?.directory.members.find((m) => m.memberId === 'ana');
    expect(ana).toMatchObject({ status: 'removed', userId: null, updatedAt: '2026-12-05T10:00:00.000Z' });
    // MemberLeft works the same way.
    await family('MemberLeft', { memberId: 'bia', kind: 'dependent' }, '2026-12-05T10:00:00.000Z');
    await family('MemberJoined', { memberId: 'bia', kind: 'dependent' }, '2026-12-02T10:00:00.000Z');
    expect((await h.read.getDirectory('F3'))?.directory.members.find((m) => m.memberId === 'bia')).toMatchObject({ status: 'removed', kind: 'dependent' });
  });
});
