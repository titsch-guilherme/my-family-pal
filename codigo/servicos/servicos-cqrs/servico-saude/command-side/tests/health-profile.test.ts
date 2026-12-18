import { describe, expect, it } from 'vitest';
import { isGuardian } from '../src/domain/access.ts';
import type { DirectoryMember, FamilyDirectory, HealthProfile } from '../src/domain/model.ts';
import { DIRECTORY, FAMILY, PEOPLE, THEO, makeHarness } from './helpers.ts';

// Health profile of an adult member (RN-SAU-PROGRESSO-011, DEC-121) and the guardian rule (DIV-015).

const profile = (h: Awaited<ReturnType<typeof makeHarness>>, memberId = 'guilherme') => h.doc<HealthProfile>('PROFILE', memberId);

describe('UpdateHealthProfile (RN-SAU-PROGRESSO-011)', () => {
  it('[RF-SAU-PROGRESSO-008] C03 Perfil de saúde já preenchido: absent fields keep, null clears', async () => {
    const h = await makeHarness();
    const reply = await h.send(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male', birthDate: '1996-03-14', heightCm: 178.5, activityLevel: 'moderate', restingEnergyKcal: 1750 });
    expect(reply.status).toBe(200);
    expect(reply.body.aggregateId).toBe('guilherme');
    expect(profile(h)).toMatchObject({ memberId: 'guilherme', sex: 'male', birthDate: '1996-03-14', heightCm: 178.5, activityLevel: 'moderate', restingEnergyKcal: 1750, updatedBy: 'guilherme', version: 1 });
    await h.ok(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', heightCm: null, activityLevel: 'light' });
    expect(profile(h)).toMatchObject({ sex: 'male', birthDate: '1996-03-14', heightCm: null, activityLevel: 'light', restingEnergyKcal: 1750, version: 2 });
  });

  it('emits HealthProfileUpdated with the values the suggested target uses (DEC-744)', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male', birthDate: '1996-03-14' });
    expect(h.events()).toEqual(['HealthProfileUpdated']);
    expect(h.lastEvent()?.data).toEqual({ memberId: 'guilherme', updatedBy: 'marina', updatedAt: '2026-12-08T12:00:00.000Z', sex: 'male', birthDate: '1996-03-14', heightCm: null, activityLevel: null, restingEnergyKcal: null });
  });

  it('refuses a birth date after today in the client time zone, a level out of the catalog and values out of the contract', async () => {
    const h = await makeHarness();
    expect(await h.refused(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', birthDate: '2026-12-09' })).toBe('future-date');
    expect(await h.refused(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', activityLevel: 'couch' })).toBe('activity-level-not-found');
    for (const body of [{ heightCm: 40 }, { heightCm: 300 }, { restingEnergyKcal: 400 }, { restingEnergyKcal: 1500.5 }, { sex: 'other' }, { age: 30 }]) {
      expect((await h.send(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', ...body })).status, JSON.stringify(body)).toBe(400);
    }
    // 01:00 on 9 December in Tokyo: the 9th is today there.
    h.clock.current = new Date('2026-12-08T16:00:00.000Z');
    h.headers['x-time-zone'] = 'Asia/Tokyo';
    await h.ok(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'guilherme', birthDate: '2026-12-09' });
    expect(h.repo.docs.size).toBe(1);
  });

  it('who reads and changes it: the adult and the other adults; dependents have no profile', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.marina, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male' });
    await h.ok(PEOPLE.marina, 'UpdateHealthProfile', { memberId: 'marina', sex: 'female' });
    expect(await h.refused(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: THEO, sex: 'male' })).toBe('dependent-no-health-profile');
    expect(await h.refused(PEOPLE.lia, 'UpdateHealthProfile', { memberId: 'lia', sex: 'female' })).toBe('dependent-no-health-profile');
    expect(await h.refused(PEOPLE.lia, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male' }, 403)).toBe('dependent-own-data-only');
    expect(await h.refused(PEOPLE.outsider, 'UpdateHealthProfile', { memberId: 'guilherme', sex: 'male' }, 403)).toBe('not-a-family-member');
    expect(profile(h, THEO)).toBeUndefined();
  });

  it('a member who left the family has no profile to change (the profile leaves with the other health data)', async () => {
    const h = await makeHarness();
    await h.ok(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'marina', sex: 'female' });
    const removed: FamilyDirectory = { ...DIRECTORY, members: DIRECTORY.members.map((m) => (m.memberId === 'marina' ? { ...m, status: 'removed', userId: null } : m)) };
    h.directory.families.set(FAMILY, removed);
    expect(await h.refused(PEOPLE.guilherme, 'UpdateHealthProfile', { memberId: 'marina', sex: 'female' }, 404)).toBe('member-not-found');
    expect(await h.refused(PEOPLE.marina, 'UpdateHealthProfile', { memberId: 'marina', sex: 'female' }, 403)).toBe('not-a-family-member');
  });
});

describe('DIV-015 guardian = every active adult', () => {
  const member = (patch: Partial<DirectoryMember>): DirectoryMember => ({ memberId: 'x', kind: 'adult', role: 'member', userId: 'U-X', status: 'active', updatedAt: '2026-12-01T00:00:00.000Z', ...patch });
  const dependent = member({ memberId: 'd', kind: 'dependent', role: null, userId: null });

  it('admin and non-admin active adults are guardians; pending adults, dependents and adult targets are not', () => {
    expect(isGuardian(member({ role: 'admin' }), dependent)).toBe(true);
    expect(isGuardian(member({ role: 'member' }), dependent)).toBe(true);
    expect(isGuardian(member({ status: 'pending' }), dependent)).toBe(false);
    expect(isGuardian(member({ kind: 'dependent', role: null }), dependent)).toBe(false);
    expect(isGuardian(member({ role: 'admin' }), member({ memberId: 'y' }))).toBe(false);
  });
});
