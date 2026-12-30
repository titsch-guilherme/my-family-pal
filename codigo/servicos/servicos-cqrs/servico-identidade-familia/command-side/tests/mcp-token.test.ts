// Token with which the MCP server of the members speaks to the services (ADR-0084 §5).
import { generateKeyPairSync, sign as rsaSign } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { createAuthorizerHandler } from '../src/adapters/inbound/authorizer/api-gateway-authorizer.ts';
import { createKmsTokenSigner, createKmsTokenVerifier, type KmsClientLike } from '../src/adapters/outbound/kms/kms-token-key.ts';
import { createMcpAuthorizer, createMcpTokenIssuer } from '../src/application/mcp-tokens.ts';
import { connectMcpClient } from '../src/domain/mcp-connections.ts';
import { MCP_OPERATIONS } from '../src/domain/mcp-operations.ts';
import { Draft } from '../src/domain/draft.ts';
import { buildApp } from '../src/main/app.ts';
import { MCP_NOTICE_VERSION } from '../src/main/config.ts';
import { mcpTokenPlace } from '../src/main/mcp-token-config.ts';
import { makeAdmin } from './admin-helpers.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

/** The two operations of KMS, over a key of this run. */
const fakeKms = () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const calls: string[] = [];
  const client: KmsClientLike = {
    send: async (command) => {
      calls.push(command.constructor.name);
      const input = command.input as { readonly Message?: Uint8Array };
      return input.Message ? { Signature: rsaSign('RSA-SHA256', input.Message, privateKey) } : { PublicKey: publicKey.export({ type: 'spki', format: 'der' }) };
    },
  };
  return { client, calls };
};

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const admin = makeAdmin(h);
  const change = (what: 'Grant' | 'Revoke') => admin.act(`Admin${what}MemberMcpAccess`, { familyId: ids.familyId, memberId: ids.guilhermeId }, { as: 'rafa' });
  await change('Grant');
  await h.ok(PEOPLE.guilherme, 'AcceptMcpNotice', { noticeVersion: MCP_NOTICE_VERSION });
  const later = (ms: number) => void (h.clock.current = new Date(h.clock.current.getTime() + ms));
  later(60_000);
  const signIn = { userId: PEOPLE.guilherme.userId, connectionId: 'J1', clientId: 'https://claude.ai/client', clientName: 'Claude', signedInAt: Math.floor(h.clock.now().getTime() / 1000) };
  const connect = (): void => {
    const draft = new Draft({ now: h.clock.now(), newId: () => 'E1' }, h.repo.families.get(ids.familyId), new Map([[signIn.userId, h.repo.users.get(signIn.userId)!]]));
    connectMcpClient(draft, signIn.userId, signIn);
    h.repo.users.set(signIn.userId, draft.user(signIn.userId)!);
  };
  const kms = fakeKms();
  const place = mcpTokenPlace('dev');
  const issue = createMcpTokenIssuer({ repo: h.repo, clock: h.clock, signer: createKmsTokenSigner(kms.client, 'key'), place, noticeVersion: MCP_NOTICE_VERSION });
  const authorizerOf = (env: string, client = kms.client) => createAuthorizerHandler(createMcpAuthorizer({ clock: h.clock, verifier: createKmsTokenVerifier(client, 'key'), place: mcpTokenPlace(env) }));
  const authorizer = authorizerOf('dev');
  const ask = (token: string, method: string, rawPath: string, by = authorizer) => by({ headers: { authorization: `Bearer ${token}` }, rawPath, requestContext: { http: { method } } });
  return { h, ids, change, later, signIn, connect, kms, issue, authorizerOf, ask };
};

const READ = ['GET', '/api/nutrition/v1/queries/GetWeeklyMenu'] as const;
const WRITE = ['POST', '/api/nutrition/v1/commands/LogFood'] as const;
const REFUSED = { isAuthorized: false };

describe('issuer', () => {
  it('only for a login that came in, of who has the access now', async () => {
    const { signIn, connect, issue, change } = await setup();
    // Not in the list of the person yet: the gate puts it there.
    await expect(issue(signIn)).rejects.toMatchObject({ code: 'mcp-access-not-granted' });
    connect();
    expect((await issue(signIn)).token.split('.')).toHaveLength(3);
    await expect(issue({ ...signIn, userId: PEOPLE.marina.userId })).rejects.toMatchObject({ code: 'mcp-access-not-granted' });
    await change('Revoke');
    await expect(issue(signIn)).rejects.toMatchObject({ code: 'mcp-access-not-granted' });
  });

  it('refuses a service that no tool has', async () => {
    const { signIn, connect, issue } = await setup();
    connect();
    for (const writes of ['backoffice', 'constructor', 'family write:health']) await expect(issue({ ...signIn, writes })).rejects.toMatchObject({ code: 'unknown-service' });
  });
});

describe('authorizer of the API of the MCP server', () => {
  it('says who it is, their family and the client, by the names the services read', async () => {
    const { ids, signIn, connect, issue, ask } = await setup();
    connect();
    const { token } = await issue(signIn);
    expect(await ask(token, ...READ)).toEqual({ isAuthorized: true, context: { 'mfp:uid': signIn.userId, 'mfp:memberships': `${ids.familyId}:admin`, 'mfp:mcp-client': 'Claude' } });
  });

  it('a token to read changes nothing, and one to write does it in one service', async () => {
    const { signIn, connect, issue, ask } = await setup();
    connect();
    const reads = (await issue(signIn)).token;
    const writes = (await issue({ ...signIn, writes: 'nutrition' })).token;
    expect(await ask(reads, ...WRITE)).toEqual(REFUSED);
    expect(await ask(writes, ...WRITE)).toMatchObject({ isAuthorized: true });
    expect(await ask(writes, ...READ)).toMatchObject({ isAuthorized: true });
    expect(await ask(writes, 'POST', '/api/health/v1/commands/LogMeasurement')).toEqual(REFUSED);
  });

  it('reaches only what the assistant does: not the account, nor the access itself', async () => {
    const { signIn, connect, issue, ask } = await setup();
    connect();
    const { token } = await issue({ ...signIn, writes: 'family' });
    expect(await ask(token, 'POST', '/api/family/v1/commands/RenameFamily')).toMatchObject({ isAuthorized: true });
    for (const name of ['DeleteUserAccount', 'AcceptMcpNotice', 'DisconnectMcpClient', 'ChangePassword']) expect(await ask(token, 'POST', `/api/family/v1/commands/${name}`), name).toEqual(REFUSED);
    for (const path of ['/api/family/v1/queries/RenameFamily', '/api/family/v1/queries/GetFamily/../GetMyMcpAccess', '/api/family/admin/v1/queries/GetFamily', '/api/toString/v1/queries/GetFamily']) expect(await ask(token, 'GET', path), path).toEqual(REFUSED);
    expect(await ask(token, 'GET', '/api/family/v1/commands/RenameFamily')).toEqual(REFUSED);
  });

  it('refuses one that is over, of another environment, changed, or signed by another key', async () => {
    const { signIn, connect, issue, ask, authorizerOf, later } = await setup();
    connect();
    const { token } = await issue(signIn);
    const [header, payload, signature] = token.split('.') as [string, string, string];
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { exp: number; iat: number };
    const withClaims = (over: object) => `${header}.${Buffer.from(JSON.stringify({ ...claims, ...over })).toString('base64url')}.${signature}`;
    expect(claims.exp - claims.iat).toBeLessThanOrEqual(300);
    expect(await ask(token, ...READ, authorizerOf('prod'))).toEqual(REFUSED);
    expect(await ask(token, ...READ, authorizerOf('dev', fakeKms().client))).toEqual(REFUSED);
    for (const changed of [withClaims({ sub: PEOPLE.marina.userId }), withClaims({ exp: claims.exp + 60 }), withClaims({ scope: 'read write:nutrition' }), `${Buffer.from('{"alg":"none"}').toString('base64url')}.${payload}.`, 'x', '']) expect(await ask(changed, ...READ), changed).toEqual(REFUSED);
    later(121_000);
    expect(await ask(token, ...READ)).toEqual(REFUSED);
  });

  it('asks KMS for the public key once, and again after a failure', async () => {
    const { signIn, connect, issue, kms, ask, authorizerOf } = await setup();
    connect();
    const { token } = await issue(signIn);
    let failures = 1;
    const by = authorizerOf('dev', { send: (command) => (failures-- > 0 ? Promise.reject(new Error('throttled')) : kms.client.send(command)) });
    await expect(ask(token, ...READ, by)).rejects.toThrow('throttled');
    for (let index = 0; index < 3; index += 1) expect(await ask(token, ...READ, by)).toMatchObject({ isAuthorized: true });
    expect(kms.calls.filter((name) => name === 'GetPublicKeyCommand')).toHaveLength(1);
  });

  it('has the operations whose contract is exposed to the assistant', () => {
    const contracts = new URL('../../../../../contratos/', import.meta.url);
    const exposed = (service: string, kind: string) =>
      readdirSync(new URL(`${service}/${kind}/`, contracts))
        .filter((file) => file.endsWith('.json') && (JSON.parse(readFileSync(new URL(`${service}/${kind}/${file}`, contracts), 'utf8')) as { 'x-assistant'?: { exposed?: boolean } })['x-assistant']?.exposed)
        .map((file) => file.replace('.v1.json', ''));
    for (const [service, { commands, queries }] of Object.entries(MCP_OPERATIONS)) {
      expect([...commands].toSorted(), service).toEqual(exposed(service, 'commands').toSorted());
      expect([...queries].toSorted(), service).toEqual(exposed(service, 'queries').toSorted());
    }
  });
});

describe('the services, behind that authorizer', () => {
  const event = (name: string, body: object, lambda: Record<string, string>) =>
    ({
      version: '2.0', routeKey: 'POST /api/family/v1/commands/{name}', rawPath: `/api/family/v1/commands/${name}`, rawQueryString: '',
      headers: { 'content-type': 'application/json', 'idempotency-key': `key-${name}` },
      requestContext: { http: { method: 'POST', path: `/api/family/v1/commands/${name}`, protocol: 'HTTP/1.1', sourceIp: '127.0.0.1', userAgent: 'test' }, requestId: 'r1', stage: '$default', authorizer: { lambda } },
      body: JSON.stringify(body), isBase64Encoded: false,
    }) as unknown as APIGatewayProxyEventV2;

  it('record who did it, by the MCP and with which client', async () => {
    const { h, ids, signIn } = await setup();
    const handler = awsLambdaFastify(buildApp(h.container));
    const lambda = { 'mfp:uid': signIn.userId, 'mfp:memberships': `${ids.familyId}:admin`, 'mfp:mcp-client': 'Claude' };
    const answer = (await handler(event('RenameFamily', { familyId: ids.familyId, name: 'Casa' }, lambda), {} as Context)) as { statusCode: number };
    expect(answer.statusCode).toBe(200);
    expect(h.repo.outbox.at(-1)).toMatchObject({ type: 'mfp.family.FamilyRenamed.v1', actortype: 'user', actorid: signIn.userId, actorvia: 'mcp', actorclient: 'Claude' });
    // Even if it got this far, the person manages the access only in the app.
    const refused = (await handler(event('WithdrawMcpNotice', {}, lambda), {} as Context)) as { statusCode: number };
    expect(refused.statusCode).toBe(403);
    await h.ok(PEOPLE.guilherme, 'RenameFamily', { familyId: ids.familyId, name: 'Outra' });
    expect(h.repo.outbox.at(-1)).not.toHaveProperty('actorvia');
  });
});
