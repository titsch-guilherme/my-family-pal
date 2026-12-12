import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

describe('RF-IDF-FAMILIA-005 Deixar de ser administrador (rebaixar)', () => {
  it('[RF-IDF-FAMILIA-005] Rebaixar outro administrador', async () => {
    const h = await makeHarness();
    const { familyId, marinaId } = await h.familyWithMembers();
    await h.ok(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role: 'admin' });
    await h.ok(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: marinaId, role: 'member' });
    expect(h.member(familyId, marinaId)?.role).toBe('member');
  });

  it('[RF-IDF-FAMILIA-005] Último administrador', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId } = await h.familyWithMembers();
    const refused = await h.send(PEOPLE.guilherme, 'ChangeMemberRole', { familyId, memberId: guilhermeId, role: 'member' });
    expect(refused.status).toBe(409);
    expect(refused.body.code).toBe('last-admin');
    expect(h.member(familyId, guilhermeId)?.role).toBe('admin');
  });
});
