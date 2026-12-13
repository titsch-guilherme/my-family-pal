import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

// The destination after login is chosen by the client from QRY-GetMyContext.
describe('RF-IDF-AUTH-005 Destino após o login', () => {
  it('[RF-IDF-AUTH-005] Usuário que já participa de uma família', async () => {
    const h = await makeHarness();
    const { familyId, guilhermeId } = await h.commands.familyWithMembers();
    await h.sync();
    const context = await h.read(PEOPLE.guilherme, 'GetMyContext');
    expect(context).toMatchObject({
      userId: PEOPLE.guilherme.userId,
      displayName: 'Guilherme Silva',
      family: { familyId, name: 'Família de Guilherme', memberId: guilhermeId, kind: 'adult', role: 'admin' },
      termsAcceptedVersion: 'terms-0.1+privacy-0.1',
    });
  });

  it('[RF-IDF-AUTH-005] Login iniciado pelo aceite de convite', async () => {
    const h = await makeHarness();
    const { familyId, liaId } = await h.commands.familyWithMembers();
    const invite = await h.commands.ok<{ url: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', { familyId, invitedName: 'Pedro' });
    await h.commands.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: h.commands.tokenOf(invite.url) });
    await h.sync();
    expect(await h.read(PEOPLE.pedro, 'GetMyContext')).toMatchObject({
      family: { familyId, memberId: invite.memberId, kind: 'adult', role: 'member' },
      // Every active adult is guardian of every dependent (RN-IDF-MEMBRO-004, DIV-015).
      guardianOf: [liaId],
    });
  });

  it('[RF-IDF-AUTH-005] Usuário sem família e sem convite', async () => {
    const h = await makeHarness();
    await h.commands.register(PEOPLE.outsider);
    await h.sync();
    expect(await h.read(PEOPLE.outsider, 'GetMyContext')).toMatchObject({ family: null, guardianOf: [] });
    // Not registered yet: first access (terms, RF-IDF-AUTH-011).
    const unknown = await h.get({ userId: 'U-NEW', email: '', name: '' }, 'GetMyContext');
    expect(unknown.status).toBe(404);
    expect(unknown.body.code).toBe('account-not-registered');
  });
});
