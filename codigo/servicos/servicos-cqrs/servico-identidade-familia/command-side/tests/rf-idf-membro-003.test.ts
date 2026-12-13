import { describe, expect, it } from 'vitest';
import { isGuardianOf } from '../src/domain/rules.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

// The data of the other modules (macros, goals, workouts) lives in servico-alimentacao and servico-saude; this
// service owns who is guardian of whom (RN-IDF-MEMBRO-004/-005): every active adult, of every dependent (DIV-015).
describe('RF-IDF-MEMBRO-003 Autonomia total do responsável sobre os dados do dependente', () => {
  it('[RF-IDF-MEMBRO-003] Editar dados do dependente em outro módulo', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId, liaId } = await h.familyWithMembers();
    const guardian = h.member(familyId, guilhermeId);
    const lia = h.member(familyId, liaId);
    expect(guardian && lia && isGuardianOf(guardian, lia)).toBe(true);
    await h.ok(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'Lia S.' });
    expect(h.member(familyId, liaId)?.displayName).toBe('Lia S.');
  });

  it('[RF-IDF-MEMBRO-003] Autonomia mantida com conta vinculada', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    await h.ok(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'Lia Silva' });
    expect(h.member(familyId, liaId)).toMatchObject({ displayName: 'Lia Silva', accountLink: 'linked' });
  });

  it('[RF-IDF-MEMBRO-003] Membro adulto também é responsável (revisto em 2026-12-13, DIV-015)', async () => {
    const h = await makeHarness();
    const { familyId, marinaId, liaId } = await h.familyWithMembers();
    const marina = h.member(familyId, marinaId);
    const lia = h.member(familyId, liaId);
    expect(marina && lia && isGuardianOf(marina, lia)).toBe(true);
    await h.ok(PEOPLE.marina, 'UpdateMemberProfile', { familyId, memberId: liaId, displayName: 'Lia M.' });
    expect(h.member(familyId, liaId)?.displayName).toBe('Lia M.');
  });

  it('[RF-IDF-MEMBRO-003] Quem não é responsável', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.familyWithMembers();
    const theo = await h.ok<{ memberId: string }>(PEOPLE.guilherme, 'AddDependent', { familyId, displayName: 'Theo' });
    const link = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId, memberId: liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(link.url) });
    const lia = h.member(familyId, liaId);
    const theoMember = h.member(familyId, theo.memberId);
    expect(lia && theoMember && isGuardianOf(lia, theoMember)).toBe(false);
    const denied = await h.send(PEOPLE.lia, 'UpdateMemberProfile', { familyId, memberId: theo.memberId, displayName: 'Theo L.' });
    expect(denied.status).toBe(403);
  });
});
