// What the member does with the access to the MCP, and who the MCP server lets in (ADR-0084 §3).
import { describe, expect, it } from 'vitest';
import { DynamoMcpUses } from '../src/adapters/outbound/dynamodb/dynamo-mcp-uses.ts';
import { createMcpGate } from '../src/application/mcp-gate.ts';
import { MCP_NOTICE_VERSION } from '../src/main/config.ts';
import { systemEnvelope } from '../src/main/system-envelope.ts';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, days, makeHarness } from './helpers.ts';

const RAFA = { as: 'rafa' };
const MINUTE = 60_000;
const CLAUDE = 'https://claude.ai/client';
const MUSE = 'https://muse.example/client';
const NOTICE = { noticeVersion: MCP_NOTICE_VERSION, timeZone: 'America/Manaus' };

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const admin = makeAdmin(h);
  const uses: Array<{ userId: string; connectionId: string; lastUsedAt: string }> = [];
  const lost: unknown[] = [];
  const gateOf = (noticeVersion: number, record = async (use: (typeof uses)[number]) => void uses.push(use)) =>
    createMcpGate({
      repo: h.repo,
      clock: h.clock,
      ids: { next: () => crypto.randomUUID() },
      uses: { record },
      noticeVersion,
      envelope: (operation, subject) => systemEnvelope(operation, subject, 'system-mcp-gate'),
      onUseLost: (error) => lost.push(error),
    });
  const gate = gateOf(MCP_NOTICE_VERSION);
  const now = () => h.clock.now().getTime();
  /** A login of now, in the whole seconds of `auth_time`. */
  const signIn = (connectionId = 'J1', userId: string = PEOPLE.guilherme.userId, at = now(), clientId = CLAUDE) => ({ userId, connectionId, clientId, clientName: clientId === CLAUDE ? 'Claude' : 'Muse', site: 'claude.ai', signedInAt: Math.floor(at / 1000) });
  const later = (ms: number) => void (h.clock.current = new Date(now() + ms));
  const change = (what: 'Grant' | 'Revoke', memberId: string) => admin.act(`Admin${what}MemberMcpAccess`, { familyId: ids.familyId, memberId }, RAFA);
  const account = (userId: string = PEOPLE.guilherme.userId) => h.repo.users.get(userId);
  /** Granted, with the notice accepted, a minute ago. */
  const ready = async () => {
    expect((await change('Grant', ids.guilhermeId)).done.status).toBe(200);
    await h.ok(PEOPLE.guilherme, 'AcceptMcpNotice', NOTICE);
    later(MINUTE);
  };
  return { h, ids, admin, uses, lost, gate, gateOf, signIn, later, change, account, ready };
};

describe('who comes in by the MCP', () => {
  it('[RF-IA-MCP-001] C01 Nasce desligado', async () => {
    const { h, gate, signIn, uses } = await setup();
    const events = h.repo.outbox.length;
    expect(await gate(signIn())).toEqual({ state: 'not_granted' });
    expect(await gate(signIn('J1', 'nobody'))).toEqual({ state: 'not_granted' });
    expect(uses).toEqual([]);
    expect(h.repo.outbox).toHaveLength(events);
    for (const [name, body] of [['AcceptMcpNotice', NOTICE], ['WithdrawMcpNotice', {}], ['DisconnectMcpClient', { connectionId: 'J1' }]] as const)
      expect(await h.send(PEOPLE.guilherme, name, body), name).toMatchObject({ status: 409, body: { code: 'mcp-access-not-granted' } });
  });

  it('[RF-IA-MCP-001] C02 Liberar um membro não libera a família', async () => {
    const { ids, gate, signIn, ready } = await setup();
    await ready();
    expect(await gate(signIn())).toEqual({ state: 'granted', familyId: ids.familyId, timeZone: 'America/Manaus' });
    expect(await gate(signIn('J2', PEOPLE.marina.userId))).toEqual({ state: 'not_granted' });
  });

  it('[RF-IA-MCP-009] C03 Pessoa de verdade não entra pelo cliente de teste: the access of a member is not worth there', async () => {
    const { gate, signIn, ready, account } = await setup();
    await ready();
    expect(await gate({ ...signIn(), testAccountsOnly: true })).toEqual({ state: 'not_granted' });
    expect(account()?.mcpAccess?.clients).toEqual([]);
    expect(await gate(signIn())).toMatchObject({ state: 'granted' });
  });

  it('[RF-IA-MCP-001] C03 O administrador da família não libera: no command of the app grants it', async () => {
    const { h, ids, account } = await setup();
    for (const name of ['AdminGrantMemberMcpAccess', 'GrantMemberMcpAccess']) expect((await h.send(PEOPLE.guilherme, name, { familyId: ids.familyId, memberId: ids.marinaId })).status, name).toBeGreaterThanOrEqual(400);
    expect(account(PEOPLE.marina.userId)?.mcpAccess).toBeUndefined();
  });

  it('[RF-IA-MCP-001] C04 Acesso retirado: the next call is refused, and a new grant does not bring the old login back', async () => {
    const { h, ids, gate, signIn, later, change, ready } = await setup();
    await ready();
    const login = signIn();
    const silent = signIn('J-SILENT');
    expect((await gate(login)).state).toBe('granted');
    await change('Revoke', ids.guilhermeId);
    expect(h.repo.outbox.slice(-2)).toMatchObject([{ type: 'mfp.family.McpClientDisconnected.v1', data: { connectionId: 'J1', cause: 'access_revoked' } }, { type: 'mfp.family.MemberMcpAccessRevoked.v1' }]);
    expect(await gate(login)).toEqual({ state: 'not_granted' });
    later(MINUTE);
    await ready();
    expect(await gate(login)).toEqual({ state: 'ended' });
    // It signed in before the grant and had not called: no list has it, and its time tells.
    expect(await gate(silent)).toEqual({ state: 'ended' });
    expect((await gate(signIn('J2'))).state).toBe('granted');
  });

  it('[RF-IA-MCP-001] C04 a login that does not say when it was made is refused', async () => {
    const { gate, signIn, ready } = await setup();
    await ready();
    const { signedInAt: _missing, ...login } = signIn();
    for (const odd of [login, { ...login, signedInAt: Number.NaN }]) expect(await gate(odd as ReturnType<typeof signIn>)).toEqual({ state: 'ended' });
  });

  it('[RF-IA-MCP-001] C04 a new grant asks for the notice again', async () => {
    const { ids, gate, signIn, later, change, ready } = await setup();
    await ready();
    await change('Revoke', ids.guilhermeId);
    await change('Grant', ids.guilhermeId);
    later(MINUTE);
    expect(await gate(signIn())).toEqual({ state: 'consent_required' });
  });

  it('[RF-IA-MCP-001] C05 Dependente não entra, even if the access were on record', async () => {
    const { h, ids, gate, signIn, change, account } = await setup();
    expect((await change('Grant', ids.liaId)).done.status).toBe(422);
    const { url } = await h.ok<{ url: string }>(PEOPLE.guilherme, 'CreateAccountLinkInvite', { familyId: ids.familyId, memberId: ids.liaId });
    await h.ok(PEOPLE.lia, 'AcceptInvite', { inviteToken: h.tokenOf(url) });
    expect((await change('Grant', ids.liaId)).done.status).toBe(422);
    const lia = account(PEOPLE.lia.userId)!;
    const at = h.clock.now().toISOString();
    h.repo.users.set(lia.userId, { ...lia, mcpAccess: { grantId: 'G', grantedAt: at, grantedBy: 'Rafa', clients: [] }, mcpNotice: { version: MCP_NOTICE_VERSION, acceptedAt: at } });
    expect(await gate(signIn('J1', PEOPLE.lia.userId))).toEqual({ state: 'not_granted' });
  });

  it('[RF-IA-MCP-001] C06 Saída da família: the access and the notice end, and another family does not bring them back', async () => {
    const { h, ids, gate, signIn, change, later, account } = await setup();
    await change('Grant', ids.marinaId);
    await h.ok(PEOPLE.marina, 'AcceptMcpNotice', NOTICE);
    later(MINUTE);
    const login = signIn('J1', PEOPLE.marina.userId);
    expect((await gate(login)).state).toBe('granted');
    await h.ok(PEOPLE.guilherme, 'RemoveMember', { familyId: ids.familyId, memberId: ids.marinaId });
    expect(await gate(login)).toEqual({ state: 'not_granted' });
    await h.ok(PEOPLE.marina, 'CreateFamily', { name: 'Outra' });
    expect(await gate(login)).toEqual({ state: 'not_granted' });
    expect(account(PEOPLE.marina.userId)).not.toHaveProperty('mcpAccess');
    expect(account(PEOPLE.marina.userId)).not.toHaveProperty('mcpNotice');
  });

  it('refuses while the family is blocked, although the account is not', async () => {
    const { h, ids, admin, gate, signIn, ready } = await setup();
    await ready();
    expect((await admin.act('AdminBlockFamily', { familyId: ids.familyId })).done.status).toBe(200);
    const { mcpAccess } = h.repo.users.get(PEOPLE.guilherme.userId)!;
    // Also if the block had left the access there.
    const user = h.repo.users.get(PEOPLE.guilherme.userId)!;
    const at = h.clock.now().toISOString();
    h.repo.users.set(user.userId, { ...user, mcpAccess: mcpAccess ?? { grantId: 'G', grantedAt: at, grantedBy: 'Rafa', clients: [] }, mcpNotice: { version: MCP_NOTICE_VERSION, acceptedAt: at } });
    expect(user.block).toBeUndefined();
    expect(await gate(signIn())).toEqual({ state: 'not_granted' });
  });
});

describe('notice of the data that leaves the app', () => {
  it('[RF-IA-MCP-003] C03 Aceite registrado: with the date and the version of the text', async () => {
    const { h, ids, change, account, gate, signIn, later } = await setup();
    await change('Grant', ids.guilhermeId);
    later(MINUTE);
    expect(await gate(signIn())).toEqual({ state: 'consent_required' });
    const acceptedAt = h.clock.now().toISOString();
    await h.ok(PEOPLE.guilherme, 'AcceptMcpNotice', NOTICE);
    expect(account()?.mcpNotice).toEqual({ version: MCP_NOTICE_VERSION, acceptedAt, timeZone: 'America/Manaus' });
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.McpNoticeAccepted.v1', data: { familyId: ids.familyId, memberId: ids.guilhermeId, userId: PEOPLE.guilherme.userId, noticeVersion: MCP_NOTICE_VERSION } });
    later(MINUTE);
    const events = h.repo.outbox.length;
    await h.ok(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: MCP_NOTICE_VERSION });
    expect(account()?.mcpNotice?.acceptedAt).toBe(acceptedAt);
    expect(h.repo.outbox).toHaveLength(events);
  });

  it('[RF-IA-MCP-003] C03 only the text in force, and only a time zone that exists', async () => {
    const { h, ids, change } = await setup();
    await change('Grant', ids.guilhermeId);
    expect(await h.send(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: MCP_NOTICE_VERSION + 1 })).toMatchObject({ status: 409, body: { code: 'mcp-notice-outdated' } });
    expect(await h.send(PEOPLE.guilherme, 'AcceptMcpNotice', { ...NOTICE, timeZone: 'Mars/Olympus' })).toMatchObject({ status: 422, body: { code: 'invalid-time-zone' } });
  });

  it('[RF-IA-MCP-003] C04 Voltar atrás: every client goes, also one that had not called yet', async () => {
    const { h, gate, signIn, later, account, ready } = await setup();
    await ready();
    const [phone, laptop, silent] = [signIn('J1'), signIn('J2'), signIn('J-SILENT')];
    await gate(phone);
    await gate(laptop);
    later(MINUTE);
    await h.ok(PEOPLE.guilherme, 'WithdrawMcpNotice', {});
    expect(h.repo.outbox.slice(-3).map(({ type, data }) => [type, data])).toMatchObject([
      ['mfp.family.McpNoticeWithdrawn.v1', {}],
      ['mfp.family.McpClientDisconnected.v1', { connectionId: 'J1', cause: 'notice_withdrawn' }],
      ['mfp.family.McpClientDisconnected.v1', { connectionId: 'J2', cause: 'notice_withdrawn' }],
    ]);
    expect(account()).toMatchObject({ mcpAccess: { clients: [] } });
    // Accepted again, the logins of before stay out.
    await h.ok(PEOPLE.guilherme, 'AcceptMcpNotice', NOTICE);
    for (const login of [phone, laptop, silent]) expect(await gate(login)).toEqual({ state: 'ended' });
    later(MINUTE);
    // What the person had allowed went too.
    expect((await gate(signIn('J3'))).state).toBe('approval_required');
  });

  it('[RF-IA-MCP-003] C05 Texto novo: asked for again until the person accepts the new one', async () => {
    const { h, gateOf, signIn, account, ready } = await setup();
    await ready();
    const next = gateOf(MCP_NOTICE_VERSION + 1);
    expect(await next(signIn())).toEqual({ state: 'consent_required' });
    h.repo.users.set(PEOPLE.guilherme.userId, { ...account()!, mcpNotice: { version: MCP_NOTICE_VERSION + 1, acceptedAt: h.clock.now().toISOString() } });
    expect((await next(signIn())).state).toBe('granted');
  });
});

describe('AI clients of the person', () => {
  it('the first call puts the client in the list, and each one says when it was used', async () => {
    const { h, ids, gate, signIn, later, account, uses, ready } = await setup();
    await ready();
    const login = signIn();
    const connectedAt = new Date(login.signedInAt * 1000).toISOString();
    later(MINUTE);
    await gate(login);
    const events = h.repo.outbox.length;
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.McpClientConnected.v1', data: { familyId: ids.familyId, memberId: ids.guilhermeId, userId: login.userId, connectionId: 'J1' } });
    expect(JSON.stringify(h.repo.outbox.at(-1))).not.toContain('Claude');
    later(MINUTE);
    await gate(login);
    expect(account()?.mcpAccess?.clients).toEqual([{ connectionId: 'J1', clientId: CLAUDE, name: 'Claude', connectedAt }]);
    expect(h.repo.outbox).toHaveLength(events);
    expect(uses.map(({ connectionId, lastUsedAt }) => [connectionId, lastUsedAt])).toEqual([['J1', new Date(h.clock.now().getTime() - MINUTE).toISOString()], ['J1', h.clock.now().toISOString()]]);
  });

  it('two calls of a new login at once connect it once', async () => {
    const { gate, signIn, account, ready } = await setup();
    await ready();
    const answers = await Promise.all([gate(signIn()), gate(signIn())]);
    expect(answers.map(({ state }) => state)).toEqual(['granted', 'granted']);
    expect(account()?.mcpAccess?.clients).toHaveLength(1);
  });

  it('answers also when the time of the last use could not be kept', async () => {
    const { gateOf, signIn, lost, ready } = await setup();
    await ready();
    expect((await gateOf(MCP_NOTICE_VERSION, () => Promise.reject(new Error('throttled')))(signIn())).state).toBe('granted');
    expect(lost).toHaveLength(1);
  });

  it('keeps 20 at most, and lets go the ones whose login is over', async () => {
    const { gate, signIn, later, account, ready } = await setup();
    await ready();
    const first = signIn('J0');
    for (let index = 0; index < 21; index += 1) {
      await gate(index === 0 ? first : signIn(`J${index}`));
      later(1000);
    }
    expect(account()?.mcpAccess?.clients.map(({ connectionId }) => connectionId)).toEqual(Array.from({ length: 20 }, (_, index) => `J${index + 1}`));
    expect(await gate(first)).toEqual({ state: 'ended' });
    later(days(31));
    await gate(signIn('J-NEW'));
    expect(account()?.mcpAccess?.clients).toHaveLength(1);
  });

  it('[RF-IA-MCP-007] C02 Desconectar: that one is refused, and the access goes on for a new connection', async () => {
    const { h, ids, gate, signIn, later, account, ready } = await setup();
    await ready();
    const [phone, laptop] = [signIn('J1'), signIn('J2')];
    await gate(phone);
    await gate(laptop);
    await h.ok(PEOPLE.guilherme, 'DisconnectMcpClient', { connectionId: 'J1' });
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.McpClientDisconnected.v1', data: { familyId: ids.familyId, memberId: ids.guilhermeId, userId: phone.userId, connectionId: 'J1', cause: 'member' } });
    expect(await gate(phone)).toEqual({ state: 'ended' });
    expect((await gate(laptop)).state).toBe('granted');
    expect(account()?.mcpNotice).toBeDefined();
    later(MINUTE);
    expect((await gate(signIn('J3'))).state).toBe('granted');
  });

  it('[RF-IA-MCP-007] C02 Desconectar: it stays out while a token of its last renewal may be alive', async () => {
    const { h, gate, signIn, later, ready } = await setup();
    await ready();
    const phone = signIn('J1');
    await gate(phone);
    await h.ok(PEOPLE.guilherme, 'DisconnectMcpClient', { connectionId: 'J1' });
    // The refresh token lasts 30 days, and the access token it gives at the end, 1 hour more.
    later(days(30) + 30 * MINUTE);
    await gate(signIn('J2'));
    await h.ok(PEOPLE.guilherme, 'DisconnectMcpClient', { connectionId: 'J2' });
    expect(await gate(phone)).toEqual({ state: 'ended' });
  });

  it('[RF-IA-MCP-007] C02 only the person, and only a client of theirs', async () => {
    const { h, ids, gate, signIn, change, ready } = await setup();
    await ready();
    await gate(signIn('J1'));
    await change('Grant', ids.marinaId);
    expect(await h.send(PEOPLE.marina, 'DisconnectMcpClient', { connectionId: 'J1' })).toMatchObject({ status: 404, body: { code: 'mcp-client-not-found' } });
    expect(await h.send({ ...PEOPLE.guilherme, type: 'assistant' }, 'DisconnectMcpClient', { connectionId: 'J1' })).toMatchObject({ status: 403 });
    expect((await gate(signIn('J1'))).state).toBe('granted');
  });

  it('the last use is of the read table, by person and connection', async () => {
    const sent: unknown[] = [];
    await new DynamoMcpUses({ send: async (command) => (sent.push((command as { input: object }).input), {}) }, 'read').record({ userId: 'U1', connectionId: 'J1', lastUsedAt: '2026-01-01T00:00:00.000Z' });
    expect(sent).toEqual([{ TableName: 'read', Item: { PK: 'USER#U1', SK: 'MCPUSE#J1', connectionId: 'J1', lastUsedAt: '2026-01-01T00:00:00.000Z' } }]);
  });
});

describe('[RF-IA-MCP-010] each AI client is allowed by the person', () => {
  const HOUR = 60 * MINUTE;
  const pending = async () => {
    const world = await setup();
    await world.ready();
    expect(await world.gate(world.signIn('J1'))).toMatchObject({ state: 'granted' });
    const answer = (name: 'Allow' | 'Refuse', connectionId = 'J1', who: Parameters<typeof world.h.send>[0] = PEOPLE.guilherme) => world.h.send(who, `${name}McpClient`, { connectionId });
    return { ...world, answer, approvals: () => world.account()?.mcpAccess?.approvals };
  };

  it('[RF-IA-MCP-010] C01 Primeira conexão sem atrito: works for 24 hours, and the request says who and until when', async () => {
    const { h, gate, signIn, later, approvals } = await pending();
    const requestedAt = h.clock.now();
    expect(approvals()).toEqual([
      { clientId: CLAUDE, connectionId: 'J1', name: 'Claude', site: 'claude.ai', requestedAt: requestedAt.toISOString(), worksUntil: new Date(requestedAt.getTime() + 24 * HOUR).toISOString(), status: 'waiting' },
    ]);
    later(24 * HOUR - 1);
    expect((await gate(signIn('J1', undefined, requestedAt.getTime()))).state).toBe('granted');
    expect(approvals()).toHaveLength(1);
  });

  it('[RF-IA-MCP-010] C03 Período terminado: stops, and signing in again gives no other', async () => {
    const { gate, signIn, later, approvals } = await pending();
    const login = signIn('J1');
    later(24 * HOUR);
    expect(await gate(login)).toEqual({ state: 'approval_required' });
    expect(await gate(signIn('J2'))).toEqual({ state: 'approval_required' });
    expect(approvals()).toHaveLength(1);
    // Another client has its own.
    expect((await gate(signIn('J3', undefined, undefined, MUSE))).state).toBe('granted');
  });

  it('[RF-IA-MCP-010] C03 Período terminado: the clients signed in by one click share the same 24 hours', async () => {
    const { h, gate, signIn, later, approvals } = await setup().then(async (world) => (await world.ready(), { ...world, approvals: () => world.account()?.mcpAccess?.approvals }));
    const at = h.clock.now().getTime();
    const logins = ['A', 'B', 'C'].map((id) => signIn(`J${id}`, undefined, at, `client-${id}`));
    expect((await gate(logins[0]!)).state).toBe('granted');
    later(23 * HOUR);
    expect((await gate(logins[1]!)).state).toBe('granted');
    later(HOUR);
    for (const login of logins) expect(await gate(login)).toEqual({ state: 'approval_required' });
    // The one that never called before still asks the person, for the usual time.
    expect(approvals()?.at(-1)).toMatchObject({ clientId: 'client-C', status: 'waiting' });
    expect(approvals()?.at(-1)?.worksUntil).toBeUndefined();
    later(days(7) - 1);
    expect(await gate(logins[2]!)).toEqual({ state: 'approval_required' });
  });

  it('[RF-IA-MCP-010] C04 Permitir: goes on without another login, and [RF-IA-MCP-010] C06 Só na primeira vez', async () => {
    const { h, gate, signIn, later, answer, approvals } = await pending();
    const login = signIn('J1');
    later(25 * HOUR);
    expect((await answer('Allow')).status).toBe(200);
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.McpClientAllowed.v1', data: { connectionId: 'J1' } });
    expect((await gate(login)).state).toBe('granted');
    later(days(20));
    expect((await gate(signIn('J2'))).state).toBe('granted');
    expect(approvals()).toMatchObject([{ status: 'allowed' }]);
    expect(await answer('Allow')).toMatchObject({ status: 404, body: { code: 'mcp-request-not-found' } });
  });

  it('[RF-IA-MCP-010] C05 Recusar: every login of it ends inside the 24 hours, and coming back has no other 24', async () => {
    const { h, gate, signIn, later, answer, account } = await pending();
    const [first, second, muse] = [signIn('J1'), signIn('J2'), signIn('J3', undefined, undefined, MUSE)];
    await gate(second);
    await gate(muse);
    expect((await answer('Refuse')).status).toBe(200);
    expect(h.repo.outbox.slice(-2).map(({ data }) => data)).toMatchObject([{ connectionId: 'J1', cause: 'refused' }, { connectionId: 'J2', cause: 'refused' }]);
    for (const login of [first, second]) expect(await gate(login)).toEqual({ state: 'ended' });
    expect((await gate(muse)).state).toBe('granted');
    expect(account()?.mcpAccess?.clients).toMatchObject([{ connectionId: 'J3' }]);
    later(MINUTE);
    expect(await gate(signIn('J4'))).toEqual({ state: 'approval_required' });
    expect((await answer('Allow', 'J4')).status).toBe(200);
    expect((await gate(signIn('J4'))).state).toBe('granted');
  });

  it('[RF-IA-MCP-010] C07 Pedido vencido: 7 days after it stopped, the login ends and the request cannot be answered', async () => {
    const { gate, signIn, later, answer } = await pending();
    const login = signIn('J1');
    later(24 * HOUR + days(7) - 1);
    expect(await gate(login)).toEqual({ state: 'approval_required' });
    later(1);
    expect(await gate(login)).toEqual({ state: 'ended' });
    expect((await answer('Allow')).status).toBe(404);
    // The new request does not bring the old login back.
    expect(await gate(signIn('J2'))).toEqual({ state: 'approval_required' });
    expect((await answer('Allow', 'J2')).status).toBe(200);
    expect(await gate(login)).toEqual({ state: 'ended' });
  });

  it('only the person answers, on a screen of the app', async () => {
    const { answer, change, ids, approvals } = await pending();
    await change('Grant', ids.marinaId);
    expect((await answer('Allow', 'J1', PEOPLE.marina)).status).toBe(404);
    expect((await answer('Allow', 'J1', { ...PEOPLE.guilherme, type: 'assistant' })).status).toBe(403);
    expect(approvals()).toMatchObject([{ status: 'waiting' }]);
  });

  it('disconnecting its last login takes back what was allowed, and not before', async () => {
    const { h, gate, signIn, answer, later, approvals } = await pending();
    await answer('Allow');
    await gate(signIn('J2'));
    await h.ok(PEOPLE.guilherme, 'DisconnectMcpClient', { connectionId: 'J1' });
    expect(approvals()).toMatchObject([{ status: 'allowed' }]);
    await h.ok(PEOPLE.guilherme, 'DisconnectMcpClient', { connectionId: 'J2' });
    expect(approvals()).toMatchObject([{ status: 'closed' }]);
    later(MINUTE);
    expect((await gate(signIn('J3'))).state).toBe('approval_required');
  });

  it('5 requests wait at most: the oldest one ends with its logins', async () => {
    const { gate, signIn, approvals } = await pending();
    const first = signIn('J1');
    for (let index = 2; index <= 6; index += 1) await gate(signIn(`J${index}`, undefined, undefined, `https://ai-${index}.example/client`));
    expect(approvals()?.filter(({ status }) => status === 'waiting').map(({ connectionId }) => connectionId)).toEqual(['J2', 'J3', 'J4', 'J5', 'J6']);
    expect(await gate(first)).toEqual({ state: 'ended' });
  });

  it('a login of before this rule goes on, and a new one asks', async () => {
    const { h, gate, signIn, account } = await pending();
    const user = account()!;
    const { approvals: _none, ...access } = user.mcpAccess!;
    h.repo.users.set(user.userId, { ...user, mcpAccess: { ...access, clients: access.clients.map(({ clientId: _id, ...client }) => client) } });
    const old = signIn('J1');
    expect((await gate(old)).state).toBe('granted');
    expect(account()?.mcpAccess).not.toHaveProperty('approvals');
    await gate(signIn('J2'));
    expect(account()?.mcpAccess?.approvals).toMatchObject([{ connectionId: 'J2', status: 'waiting' }]);
    expect((await gate(old)).state).toBe('granted');
  });
});
