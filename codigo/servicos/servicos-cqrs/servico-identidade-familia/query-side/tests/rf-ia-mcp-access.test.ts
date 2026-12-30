// What the person sees of their own access to the MCP, from the real state of the command side.
import GetMyMcpAccess from '@mfp/contracts/family/queries/GetMyMcpAccess.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { makeAdmin } from '../../command-side/tests/admin-helpers.ts';
import { createMcpGate } from '../../command-side/src/application/mcp-gate.ts';
import type { Persona } from '../../command-side/tests/helpers.ts';
import { systemEnvelope } from '../../command-side/src/main/system-envelope.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { createQueryHandlers } from '../src/application/queries.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const DAY = 24 * 60 * 60_000;
const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(GetMyMcpAccess.properties.result);

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.commands.familyWithMembers();
  const { clock, repo } = h.commands;
  const admin = makeAdmin(h.commands);
  const gate = createMcpGate({
    repo, clock, noticeVersion: 1,
    ids: { next: () => crypto.randomUUID() },
    uses: { record: async (use) => void h.views.mcpUses.push(use) },
    envelope: (operation, subject) => systemEnvelope(operation, subject, 'system-mcp-gate'),
    onUseLost: () => undefined,
  });
  const call = (connectionId: string) => gate({ userId: PEOPLE.guilherme.userId, connectionId, clientId: 'https://claude.ai/client', clientName: 'Claude', site: 'claude.ai', signedInAt: Math.floor(clock.now().getTime() / 1000) });
  const later = (ms: number) => void (clock.current = new Date(clock.current.getTime() + ms));
  const change = (what: 'Grant' | 'Revoke') => admin.act(`Admin${what}MemberMcpAccess`, { familyId: ids.familyId, memberId: ids.guilhermeId }, { as: 'rafa' });
  const mine = async (who: Persona = PEOPLE.guilherme) => {
    await h.sync();
    const body = await h.read(who, 'GetMyMcpAccess');
    expect(validate(body), JSON.stringify(validate.errors)).toBe(true);
    return body;
  };
  return { h, ids, admin, clock, call, later, change, mine };
};

describe('the access of the person to the MCP', () => {
  it('who was not granted hears only that, and so does who had it taken away', async () => {
    const { change, mine } = await setup();
    expect(await mine()).toEqual({ access: 'not_granted' });
    await change('Grant');
    await change('Revoke');
    expect(await mine()).toEqual({ access: 'not_granted' });
  });

  it('[RF-IA-MCP-003] C03 Aceite registrado: which text is in force, and which one was accepted and when', async () => {
    const { h, clock, change, mine } = await setup();
    await change('Grant');
    const base = { access: 'granted', serverUrl: 'https://dev.my-family-pal.com/mcp', clients: [] };
    expect(await mine()).toEqual({ ...base, notice: { currentVersion: 1 } });
    await h.commands.ok(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: 1 });
    expect(await mine()).toEqual({ ...base, notice: { currentVersion: 1, acceptedVersion: 1, acceptedAt: clock.now().toISOString() } });
    await h.commands.ok(PEOPLE.guilherme, 'WithdrawMcpNotice', {});
    expect(await mine()).toEqual({ ...base, notice: { currentVersion: 1 } });
  });

  it('each change says the version to wait for on the next read (ADR-0078)', async () => {
    const { h, change } = await setup();
    await change('Grant');
    await h.sync();
    const { body } = await h.commands.send(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: 1 });
    const { version } = (body as unknown as { versions: Array<{ version: number }> }).versions[0]!;
    expect(await h.get(PEOPLE.guilherme, 'GetMyMcpAccess', { minVersion: version })).toMatchObject({ status: 409, body: { code: 'projection-behind' } });
    await h.sync();
    expect(await h.read(PEOPLE.guilherme, 'GetMyMcpAccess', { minVersion: version })).toMatchObject({ notice: { acceptedVersion: 1 } });
  });

  it('the clients, newest first, with the last use of each one, and without the ones whose login is over', async () => {
    const { h, clock, call, later, change, mine } = await setup();
    await change('Grant');
    await h.commands.ok(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: 1 });
    later(1000);
    const first = clock.now().toISOString();
    await call('J1');
    await h.commands.ok(PEOPLE.guilherme, 'AllowMcpClient', { connectionId: 'J1' });
    later(DAY);
    const second = clock.now().toISOString();
    await call('J2');
    expect((await mine()).clients).toEqual([{ connectionId: 'J2', name: 'Claude', connectedAt: second, lastUsedAt: second }, { connectionId: 'J1', name: 'Claude', connectedAt: first, lastUsedAt: first }]);
    later(29 * DAY);
    expect((await mine()).clients).toMatchObject([{ connectionId: 'J2' }]);
  });

  it('[RF-IA-MCP-010] C01 the client that was not allowed yet is a request, and not in the list; then the other way', async () => {
    const { h, clock, call, later, change, mine } = await setup();
    await change('Grant');
    await h.commands.ok(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: 1 });
    later(1000);
    const requestedAt = clock.now();
    await call('J1');
    expect(await mine()).toMatchObject({ clients: [], requests: [{ connectionId: 'J1', name: 'Claude', site: 'claude.ai', requestedAt: requestedAt.toISOString(), worksUntil: new Date(requestedAt.getTime() + DAY).toISOString() }] });
    later(DAY + 7 * DAY);
    expect(await mine()).toEqual(expect.not.objectContaining({ requests: expect.anything() }));
    later(-8 * DAY);
    await h.commands.ok(PEOPLE.guilherme, 'AllowMcpClient', { connectionId: 'J1' });
    const after = await mine();
    expect(after).not.toHaveProperty('requests');
    expect(after.clients).toMatchObject([{ connectionId: 'J1' }]);
  });

  it('is of the person alone, and stops with the account', async () => {
    const { h, admin, change, mine } = await setup();
    await change('Grant');
    expect(await mine(PEOPLE.marina)).toEqual({ access: 'not_granted' });
    await admin.act('AdminBlockUser', { userId: PEOPLE.guilherme.userId });
    await h.sync();
    expect((await h.get(PEOPLE.guilherme, 'GetMyMcpAccess')).status).toBe(403);
  });

  it('where the server is not published, nobody has it', async () => {
    const { h, change } = await setup();
    await change('Grant');
    await h.sync();
    const handlers = createQueryHandlers(h.views, h.commands.clock, { inviteBaseUrl: '', opener: { open: async () => '' } }, 'v1', { serverUrl: undefined, noticeVersion: 1 });
    expect(await handlers.getMyMcpAccess({ userId: PEOPLE.guilherme.userId } as never)).toEqual({ access: 'not_granted' });
  });

  it('reads the uses of one person from their partition', async () => {
    const sent: object[] = [];
    const model = new DynamoReadModel({ send: async (command) => (sent.push((command as { input: object }).input), { Items: [{ PK: 'USER#U1', SK: 'MCPUSE#J1', connectionId: 'J1', lastUsedAt: '2026-01-01T00:00:00.000Z' }] }) }, 'table');
    expect(await model.listMcpUses('U1')).toEqual([{ userId: 'U1', connectionId: 'J1', lastUsedAt: '2026-01-01T00:00:00.000Z' }]);
    expect(sent).toMatchObject([{ ExpressionAttributeValues: { ':pk': 'USER#U1', ':use': 'MCPUSE#' } }]);
  });
});

describe('what the services say to the calls of an AI client', () => {
  it('[RF-IA-MCP-004] C04 O serviço dá a palavra final: the role of the person refuses, and nothing changes', async () => {
    const { h, ids } = await setup();
    const events = h.commands.repo.outbox.length;
    for (const [name, body] of [['CreateInvite', { familyId: ids.familyId, invitedName: 'Rafa' }], ['RenameFamily', { familyId: ids.familyId, name: 'Outra' }], ['ChangeMemberRole', { familyId: ids.familyId, memberId: ids.marinaId, role: 'admin' }]] as const)
      expect((await h.commands.send(PEOPLE.marina, name, body)).status, name).toBe(403);
    expect(h.commands.repo.outbox).toHaveLength(events);
  });

  it('[RF-IA-MCP-004] C05 Outra família: a member of another family is as one that does not exist', async () => {
    const { h, ids } = await setup();
    await h.commands.ok(PEOPLE.outsider, 'CreateFamily', { name: 'Outra' });
    await h.sync();
    const ask = (memberId: string) => h.get<{ detail?: string }>(PEOPLE.outsider, 'GetMemberProfile', { familyId: ids.familyId, memberId });
    const [real, none] = [await ask(ids.marinaId), await ask('nobody')];
    expect([real.status, real.body.code]).toEqual([none.status, none.body.code]);
    const { familyId } = await h.read<{ family: { familyId: string } }>(PEOPLE.outsider, 'GetMyContext').then(({ family }) => family);
    expect(await h.get(PEOPLE.outsider, 'GetMemberProfile', { familyId, memberId: ids.marinaId })).toMatchObject({ status: 404 });
  });
});
