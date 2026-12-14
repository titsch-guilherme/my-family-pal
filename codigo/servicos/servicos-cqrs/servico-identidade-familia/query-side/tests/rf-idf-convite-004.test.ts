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

  it('[RF-IDF-CONVITE-004] cancelled or used answers unavailable; a corrected name shows', async () => {
    const { h, familyId, invite, token } = await setup();
    await h.commands.ok(PEOPLE.guilherme, 'UpdateMemberProfile', { familyId, memberId: invite.memberId, displayName: 'Pedro H.' });
    await h.sync();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toMatchObject({ invitedName: 'Pedro H.' });
    await h.commands.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: token });
    await h.sync();
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toEqual({ state: 'unavailable' });
  });
});

describe('RF-IDF-CONVITE-004 Convite depois de instalar, outro ambiente e navegador', () => {
  it('[RF-IDF-CONVITE-004] C03 Convite preservado após instalar: opening the link does not consume the invite and the app restores the same acceptance screen', async () => {
    const { h, token } = await setup();
    // The invite page (before installing) and the app on its first open (after installing) read the same token.
    const first = await h.read(null, 'GetInvitePreview', { inviteToken: token });
    h.commands.clock.current = new Date('2026-12-09T12:00:00.000Z');
    const afterInstall = await h.read(null, 'GetInvitePreview', { inviteToken: token });
    expect(afterInstall).toEqual(first);
    expect(afterInstall).toMatchObject({ state: 'valid', invitedName: 'Pedro' });
    // Still acceptable from the app.
    await h.commands.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: token });
  });

  it('[RF-IDF-CONVITE-004] C05 App de outro ambiente instalado: the link uses the environment domain and another environment does not know the invite', async () => {
    const { loadConfig } = await import('../../command-side/src/main/config.ts');
    const aws = { TABLE_NAME: 'mfp-x-family-write', INVITE_TOKEN_KMS_KEY_ID: 'alias/x', USER_POOL_ID: 'pool', PASSWORD_APP_CLIENT_ID: 'client', SIGN_UP_KEY_SECRET_ID: 'arn:signing', MAIL_FROM: 'My Family Pal <no-reply@example.com>' };
    expect(loadConfig({ ...aws, SERVICE_ENV: 'dev' }).inviteBaseUrl).toBe('https://dev.my-family-pal.com');
    expect(loadConfig({ ...aws, SERVICE_ENV: 'prod' }).inviteBaseUrl).toBe('https://my-family-pal.com');

    // dev link: its host is dev's (the prod app does not claim it), and prod's service does not know the token.
    const { invite, token } = await setup();
    expect(new URL(invite.url).host).toBe('dev.my-family-pal.com');
    const prod = await makeHarness();
    await prod.commands.familyWithMembers();
    await prod.sync();
    expect(await prod.read(null, 'GetInvitePreview', { inviteToken: token })).toEqual({ state: 'unavailable' });
    const accept = await prod.commands.send(PEOPLE.pedro, 'AcceptInvite', { inviteToken: token });
    expect(accept.status).toBe(422);
    expect(accept.body.code).toBe('invite-unavailable');
  });

  it('[RF-IDF-CONVITE-004] C06 Continuar no navegador ou link aberto no computador: the preview is public and acceptance with the Google account works', async () => {
    const { h, familyId, invite, token } = await setup();
    // No login yet: the web-app accept screen reads the public preview.
    expect(await h.read(null, 'GetInvitePreview', { inviteToken: token })).toMatchObject({ state: 'valid', invitedName: 'Pedro' });
    // After "Entrar com Google e aceitar".
    await h.commands.ok(PEOPLE.pedro, 'AcceptInvite', { inviteToken: token });
    await h.sync();
    expect(await h.read(PEOPLE.pedro, 'GetMyContext')).toMatchObject({ family: { familyId, memberId: invite.memberId, role: 'member' } });
  });
});
