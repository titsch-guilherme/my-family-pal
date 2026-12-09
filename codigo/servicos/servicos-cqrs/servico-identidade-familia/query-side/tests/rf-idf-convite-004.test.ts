import { describe, expect, it } from 'vitest';
import { PEOPLE, makeHarness } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  const invite = await h.commands.ok<{ url: string; inviteId: string; memberId: string }>(PEOPLE.guilherme, 'CreateInvite', {
    familyId: ids.familyId,
    invitedName: 'Pedro',
  });
  await h.sync();
  return { h, ...ids, invite, token: h.commands.tokenOf(invite.url) };
};

// The app/web page of the link reads QRY-GetInvitePreview without login (RN-IDF-CONVITE-015, -018).
describe('RF-IDF-CONVITE-004 Abertura do link do convite', () => {
  it('[RF-IDF-CONVITE-004] App instalado', async () => {
    const { h, token } = await setup();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toEqual({
      state: 'valid',
      type: 'join',
      familyName: 'Família de Guilherme',
      inviterFirstName: 'Guilherme',
      invitedName: 'Pedro',
    });
  });

  it('[RF-IDF-CONVITE-004] App não instalado em celular', async () => {
    const { h, token } = await setup();
    const reply = await h.get(null, 'GetInvitePreview', { inviteToken: token });
    expect(reply.status).toBe(200);
    expect(reply.headers['cache-control']).toBe('no-store');
  });

  it('[RF-IDF-CONVITE-004] O link funciona em qualquer ambiente', async () => {
    const { h, invite, token } = await setup();
    expect(invite.url).toBe(`https://dev.my-family-pal.com/invite/${token}`);
    // Same answer for expired, used, cancelled and unknown: no name of person or family.
    const unknown = await h.read(null, 'GetInvitePreview', { inviteToken: 'unknown-token-000000000000' });
    expect(unknown).toEqual({ state: 'unavailable' });
    h.commands.clock.current = new Date('2026-12-16T00:00:00.000Z');
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toEqual({ state: 'unavailable' });
  });

  it('[RF-IDF-CONVITE-004] cancelado ou usado responde indisponível; nome corrigido aparece', async () => {
    const { h, familyId, invite, token } = await setup();
    await h.commands.ok(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: invite.memberId, displayName: 'Pedro H.' });
    await h.sync();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toMatchObject({ invitedName: 'Pedro H.' });
    await h.commands.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: token });
    await h.sync();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toEqual({ state: 'unavailable' });
  });
});
