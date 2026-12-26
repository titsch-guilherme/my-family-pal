import { S3Client } from '@aws-sdk/client-s3';
import type { AuditRecord, Session } from '@mfp/admin-kit/core';
import { MemoryConnectionStore } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { CognitoOperatorDirectory } from '../src/adapters/outbound/cognito/cognito-operator-directory.ts';
import { CognitoOwnPasskeys } from '../src/adapters/outbound/cognito/cognito-own-passkeys.ts';
import { DynamoAuditTrail } from '../src/adapters/outbound/dynamodb/dynamo-audit-trail.ts';
import { createDynamoControlStores } from '../src/adapters/outbound/dynamodb/dynamo-control-stores.ts';
import { S3ExportStore } from '../src/adapters/outbound/s3/s3-export-store.ts';
import { deactivateOperator } from '../src/application/commands.ts';
import { loadConfig } from '../src/main/config.ts';
import { createContainer } from '../src/main/container.ts';
import { START, testConfig } from './helpers.ts';

type Input = Record<string, unknown>;
interface Command { readonly constructor: { readonly name: string }; readonly input: Input }
const named = (name: string): Error => Object.assign(new Error(name), { name });

interface User { attributes: Record<string, string>; groups: string[]; enabled: boolean; status: string; mfa: string[] }

/** The part of the Cognito API the directory uses, with its rules (user name = `sub`, unique e-mail, two users per page). */
const fakeCognito = (failOn?: string) => {
  const users = new Map<string, User>();
  const passkeys = [
    { CredentialId: 'old', FriendlyCredentialName: 'n'.repeat(200), CreatedAt: START },
    { CredentialId: 'new', FriendlyCredentialName: '', CreatedAt: new Date(START.getTime() + 1000) },
  ];
  const calls: { name: string; input: Input }[] = [];
  let seq = 0;
  const attributesOf = (user: User) => Object.entries(user.attributes).map(([Name, Value]) => ({ Name, Value }));
  const handlers: Record<string, (input: Input) => unknown> = {
    AdminGetUserCommand: ({ Username }) => {
      // The e-mail is an alias of the user name, as in the pool.
      const found = [...users].find(([sub, u]) => sub === Username || u.attributes.email === Username);
      if (!found) throw named('UserNotFoundException');
      const [sub, user] = found;
      return { Username: sub, UserAttributes: attributesOf(user), Enabled: user.enabled, UserStatus: user.status, UserMFASettingList: user.mfa, UserCreateDate: START };
    },
    AdminListGroupsForUserCommand: ({ Username }) => ({ Groups: users.get(Username as string)?.groups.map((GroupName) => ({ GroupName })) }),
    AdminCreateUserCommand: ({ Username, UserAttributes }) => {
      if ([...users.values()].some((u) => u.attributes.email === Username)) throw named('UsernameExistsException');
      const sub = `sub-${++seq}`;
      const attributes = Object.fromEntries((UserAttributes as { Name: string; Value: string }[]).map((a) => [a.Name, a.Value]));
      users.set(sub, { attributes, groups: [], enabled: true, status: 'FORCE_CHANGE_PASSWORD', mfa: [] });
      return { User: { Username: sub, UserCreateDate: START } };
    },
    AdminDeleteUserCommand: ({ Username }) => {
      if (!users.delete(Username as string)) throw named('UserNotFoundException');
    },
    AdminDisableUserCommand: ({ Username }) => void ((users.get(Username as string) as User).enabled = false),
    AdminUserGlobalSignOutCommand: ({ Username }) => {
      if (!users.has(Username as string)) throw named('UserNotFoundException');
      return {};
    },
    AdminAddUserToGroupCommand: ({ Username, GroupName }) => void users.get(Username as string)?.groups.push(GroupName as string),
    AdminRemoveUserFromGroupCommand: ({ Username, GroupName }) => {
      const user = users.get(Username as string) as User;
      user.groups = user.groups.filter((g) => g !== GroupName);
    },
    ListUsersCommand: ({ PaginationToken }) => {
      const from = Number(PaginationToken ?? 0);
      const all = [...users].map(([Username, user]) => ({ Username, Attributes: attributesOf(user) }));
      return { Users: all.slice(from, from + 2), PaginationToken: from + 2 < all.length ? String(from + 2) : undefined };
    },
    // One passkey per page.
    ListWebAuthnCredentialsCommand: ({ AccessToken, NextToken }) => {
      const own = AccessToken === 'token-of-bia' ? passkeys : [];
      const from = Number(NextToken ?? 0);
      return { Credentials: own.slice(from, from + 1), NextToken: from + 1 < own.length ? String(from + 1) : undefined };
    },
    DeleteWebAuthnCredentialCommand: ({ CredentialId }) => {
      const at = passkeys.findIndex((p) => p.CredentialId === CredentialId);
      if (at < 0) throw named('ResourceNotFoundException');
      passkeys.splice(at, 1);
      return {};
    },
  };
  const client = {
    async send(command: unknown) {
      const { constructor, input } = command as Command;
      calls.push({ name: constructor.name, input });
      if (constructor.name === failOn) throw named('InternalErrorException');
      const handle = handlers[constructor.name];
      if (!handle) throw new Error(`unexpected ${constructor.name}`);
      return handle(input);
    },
  };
  return { client, users, calls };
};

const bia = { email: 'bia@my-family-pal.com', name: 'Bia', roles: ['support', 'read-only'] as const };

describe('operators in Cognito', () => {
  it('RF-BKO-ACESSO-009 C01 and C04: a test operator starts as an invited one, without e-mail, and only test ones are deleted', async () => {
    const { client, users, calls } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    await directory.invite(bia);
    const email = 'e2e-1@my-family-pal.com';
    const entry = await directory.createTest({ email, name: 'Teste', roles: ['platform-admin'], password: 'temporary' });
    expect(calls.filter((c) => c.name === 'AdminCreateUserCommand').at(-1)?.input).toMatchObject({ MessageAction: 'SUPPRESS', TemporaryPassword: 'temporary' });
    expect(calls.filter((c) => c.name === 'AdminCreateUserCommand').at(0)?.input).not.toHaveProperty('MessageAction');
    expect(await directory.find(entry.operatorId)).toMatchObject({ status: 'invited', roles: ['platform-admin'] });
    expect((await directory.listTest()).map((e) => e.email)).toEqual([email]);
    expect(await directory.deleteTest('bia@my-family-pal.com')).toBe(false);
    expect(await directory.deleteTest(email)).toBe(true);
    expect(await directory.deleteTest(email)).toBe(false);
    expect([...users.keys()]).toEqual(['sub-1']);
    await expect(directory.createTest({ ...bia, password: 'x' })).rejects.toThrow('not the e-mail of a test operator');
  });

  it('RF-BKO-ACESSO-009 C04 and C05: two runs that delete the same test operator at once both succeed', async () => {
    const { client, users } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    const email = 'e2e-1@my-family-pal.com';
    await directory.createTest({ email, name: 'Teste', roles: ['support'], password: 'temporary' });
    const deleted = await Promise.all([directory.deleteTest(email), directory.deleteTest(email)]);
    expect(deleted.filter(Boolean)).toHaveLength(1);
    expect(users.size).toBe(0);
  });

  it('invites by e-mail, in the group of each role, and reads the operator back', async () => {
    const { client, users, calls } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    const invited = await directory.invite(bia);
    expect(users.get('sub-1')?.groups).toEqual(['support', 'viewer']);
    expect(calls[0]?.input).toMatchObject({ UserPoolId: 'pool', Username: bia.email, DesiredDeliveryMediums: ['EMAIL'] });
    expect(await directory.find('sub-1')).toEqual(invited);
    expect(invited).toMatchObject({ operatorId: 'sub-1', status: 'invited', roles: ['support', 'read-only'], invitedAt: START });
  });

  it('refuses an e-mail that is taken and leaves no account without its roles', async () => {
    const taken = fakeCognito();
    const directory = new CognitoOperatorDirectory(taken.client, 'pool');
    await directory.invite(bia);
    await expect(directory.invite(bia)).rejects.toMatchObject({ code: 'operator_already_exists' });
    const broken = fakeCognito('AdminAddUserToGroupCommand');
    await expect(new CognitoOperatorDirectory(broken.client, 'pool').invite(bia)).rejects.toThrow('InternalErrorException');
    expect(broken.users.size).toBe(0);
  });

  it('changes only the groups that differ, adding first', async () => {
    const { client, users, calls } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    const operator = await directory.invite(bia);
    calls.length = 0;
    await directory.setRoles(operator, ['support', 'catalog-curator']);
    expect(users.get('sub-1')?.groups).toEqual(['support', 'catalog-curator']);
    expect(calls.map((c) => c.name).filter((n) => n.includes('Group') && !n.includes('List'))).toEqual(['AdminAddUserToGroupCommand', 'AdminRemoveUserFromGroupCommand']);
  });

  it('disables and signs out who is deactivated', async () => {
    const { client, calls } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    await directory.deactivate(await directory.invite(bia));
    expect(calls.slice(-2).map((c) => c.name)).toEqual(['AdminDisableUserCommand', 'AdminUserGlobalSignOutCommand']);
    expect((await directory.find('sub-1'))?.status).toBe('deactivated');
  });

  it('keeps the operator through a reset of the factors, although the account is another one', async () => {
    const { client, users } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    const operator = await directory.invite(bia);
    const user = users.get('sub-1') as User;
    Object.assign(user, { status: 'CONFIRMED', mfa: ['SOFTWARE_TOKEN_MFA'] });
    expect(await directory.find('sub-1')).toMatchObject({ status: 'active', totp: true, invitedAt: undefined });
    await directory.resetFactors(operator);
    expect([...users.keys()]).toEqual(['sub-2']);
    const expected = { operatorId: 'sub-1', name: 'Bia', email: bia.email, roles: ['support', 'read-only'], status: 'invited', totp: false };
    // By the token of the new account and by the id everyone knows.
    expect(await directory.find('sub-2')).toMatchObject(expected);
    expect(await directory.find('sub-1')).toMatchObject(expected);
    // A token of the replaced account opens nothing, even once the new one is active.
    expect(await directory.ofAccount('sub-1')).toBeUndefined();
    expect(await directory.ofAccount('sub-2')).toMatchObject(expected);
    await directory.resetFactors((await directory.find('sub-1'))!);
    expect(await directory.find('sub-3')).toMatchObject(expected);
    // Back from a deactivation: same id, with the name and the roles of the new invitation.
    const back = (await directory.find('sub-1'))!;
    await directory.deactivate(back);
    await directory.reactivate(back, { email: bia.email, name: 'Beatriz', roles: ['support'] });
    expect(await directory.find('sub-1')).toMatchObject({ ...expected, name: 'Beatriz', roles: ['support'] });
  });

  it('lists every page, without the accounts that have no role, and names the first administrator by the e-mail', async () => {
    const { client, users } = fakeCognito();
    const directory = new CognitoOperatorDirectory(client, 'pool');
    for (const name of ['a', 'b', 'c', 'd', 'e']) await directory.invite({ email: `${name}@my-family-pal.com`, name, roles: name === 'e' ? [] : ['support'] });
    delete users.get('sub-1')?.attributes.name;
    expect((await directory.list()).map((o) => o.name)).toEqual(['a', 'b', 'c', 'd']);
    expect(await directory.find('unknown')).toBeUndefined();
  });

  it('RF-BKO-ACESSO-006 C04 keeps the last administrator whatever name the account is called by', async () => {
    const { client, users } = fakeCognito();
    const operators = new CognitoOperatorDirectory(client, 'pool');
    const admin = { email: 'rafa@my-family-pal.com', name: 'Rafa', roles: ['platform-admin'] as const };
    await operators.resetFactors(await operators.invite(admin));
    (users.get('sub-2') as User).status = 'CONFIRMED';
    const { adminLock, activity } = createDynamoControlStores(fakeDynamo().client, 'control');
    const command = deactivateOperator({ operators, adminLock, activity, connections: new MemoryConnectionStore(), clock: { now: () => START } });
    const execute = (body: { operatorId: string }) => command.execute(body, { operator: admin } as unknown as Session, {} as never);
    await expect(execute({ operatorId: 'sub-1' })).rejects.toMatchObject({ code: 'last_platform_admin' });
    for (const operatorId of ['sub-2', admin.email]) await expect(execute({ operatorId })).rejects.toMatchObject({ code: 'operator_not_found' });
    expect(users.get('sub-2')?.enabled).toBe(true);
  });

  it('asks for a new sign-in when Cognito no longer takes the token', async () => {
    const revoked = { send: () => Promise.reject(named('NotAuthorizedException')) };
    await expect(new CognitoOwnPasskeys(revoked).list('token')).rejects.toMatchObject({ status: 401 });
    await expect(new CognitoOwnPasskeys(revoked).remove('token', 'old')).rejects.toMatchObject({ status: 401 });
  });

  it('[RF-BKO-ACESSO-008] C01 lists every page of the passkeys of the holder of the token, newest first, and removes one', async () => {
    const { client, calls } = fakeCognito();
    const passkeys = new CognitoOwnPasskeys(client);
    const listed = await passkeys.list('token-of-bia');
    expect(listed.map(({ id, name }) => [id, name.length > 100 ? name.length : name])).toEqual([['new', 'Passkey'], ['old', 120]]);
    expect(await passkeys.remove('token-of-bia', 'old')).toBe(true);
    expect(calls.at(-1)?.input).toEqual({ AccessToken: 'token-of-bia', CredentialId: 'old' });
    expect(await passkeys.remove('token-of-bia', 'old')).toBe(false);
    expect(await passkeys.list('token-of-bia')).toHaveLength(1);
  });
});

/** Keeps items and applies the conditions the stores rely on. */
const fakeDynamo = () => {
  const items = new Map<string, Record<string, unknown>>();
  const failed = () => named('ConditionalCheckFailedException');
  return {
    items,
    client: {
      async send(command: unknown) {
        const { constructor, input } = command as Command;
        const values = (input.ExpressionAttributeValues ?? {}) as Record<string, never>;
        const item = (input.Item ?? input.Key) as Record<string, unknown>;
        const pk = item.PK as string;
        const saved = items.get(pk);
        if (constructor.name === 'GetCommand') return { Item: saved };
        if (constructor.name === 'PutCommand') {
          if (input.ConditionExpression === 'attribute_not_exists(PK) OR expiresAt < :now' && saved && !((saved.expiresAt as number) < values[':now']!)) throw failed();
          items.set(pk, item);
          return {};
        }
        if (constructor.name === 'UpdateCommand') {
          if (input.ConditionExpression === 'attribute_exists(PK)' && !saved) throw failed();
          const changes = String(input.UpdateExpression).replace('SET ', '').split(', ').map((change) => change.split(' = ') as [string, string]);
          items.set(pk, { ...item, ...saved, ...Object.fromEntries(changes.map(([name, value]) => [name, values[value]])) });
          return {};
        }
        if (constructor.name === 'DeleteCommand') {
          if (saved?.owner !== values[':owner']) throw failed();
          items.delete(pk);
          return {};
        }
        throw new Error(`unexpected ${constructor.name}`);
      },
    },
  };
};

describe('control table', () => {
  const later = (ms: number) => new Date(START.getTime() + ms);

  it('lets one change of administrators run at a time and frees the lock, even after a failure', async () => {
    let at = START;
    const db = fakeDynamo();
    const { adminLock } = createDynamoControlStores(db.client, 'control', () => at);
    await adminLock.run(async () => {
      await expect(adminLock.run(async () => 'in')).rejects.toMatchObject({ code: 'operators_busy' });
    });
    await expect(adminLock.run(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom');
    expect(db.items.size).toBe(0);
    // A holder that died: the lock expires.
    db.items.set('LOCK#admins', { PK: 'LOCK#admins', owner: 'dead', expiresAt: START.getTime() / 1000 + 30 });
    at = later(31_000);
    expect(await adminLock.run(async () => 'in')).toBe('in');
  });

  it('keeps the activity and forgets an idempotency record after its time', async () => {
    let at = START;
    const { activity, idempotency } = createDynamoControlStores(fakeDynamo().client, 'control', () => at);
    await activity.note('bia', { lastAccessAt: START });
    expect(await activity.get('bia')).toEqual({ lastAccessAt: START, passkeys: 0 });
    await activity.note('bia', { lastAccessAt: START, passkeys: 2 });
    await activity.note('bia', { lastAccessAt: later(1000) });
    expect(await activity.get('bia')).toEqual({ lastAccessAt: later(1000), passkeys: 2 });
    for (const operatorId of ['bia', 'caio']) await activity.forgetPasskeys(operatorId);
    expect(await activity.get('bia')).toEqual({ lastAccessAt: later(1000), passkeys: 0 });
    expect(await activity.get('caio')).toBeUndefined();
    const record = { scope: 'bia', key: 'k', operation: 'X', fingerprint: 'f', status: 200, body: {}, createdAt: START.toISOString(), expiresAt: START.getTime() / 1000 + 60 };
    await idempotency.save(record);
    expect(await idempotency.find('bia', 'k')).toEqual(record);
    at = later(60_000);
    expect(await idempotency.find('bia', 'k')).toBeUndefined();
  });
});

describe('trail in DynamoDB', () => {
  const DAY = 24 * 60 * 60_000;
  type Item = Record<string, unknown> & { PK: string; SK: string };

  /** Key condition, order and pages (two items each) of the `Query`, and the `Put` of the writer. */
  const fakeTable = () => {
    const items: Item[] = [];
    const queries: Input[] = [];
    const client = {
      async send(command: unknown) {
        const { constructor, input } = command as Command;
        if (constructor.name === 'PutCommand') return void items.push(input.Item as Item);
        expect(constructor.name).toBe('QueryCommand');
        queries.push(input);
        const { ':day': day, ':from': from, ':to': to } = input.ExpressionAttributeValues as Record<string, string>;
        // As DynamoDB does.
        if ((from as string) > (to as string)) throw new Error('ValidationException: The BETWEEN operator requires upper bound to be greater than or equal to lower bound');
        const after = (input.ExclusiveStartKey as Item | undefined)?.SK;
        const found = items
          .filter((i) => i.PK === day && i.SK >= (from as string) && i.SK <= (to as string) && (!after || i.SK < after))
          .sort((a, b) => (a.SK < b.SK ? 1 : -1));
        const page = found.slice(0, 2);
        return { Items: page, ...(found.length > 2 ? { LastEvaluatedKey: { PK: day, SK: page[1]?.SK } } : {}) };
      },
    };
    return { client, items, queries };
  };
  const record = (id: string, msAgo: number): AuditRecord => ({
    id, at: new Date(START.getTime() - msAgo), operatorId: 'bia', roles: ['support'], channel: 'web', clientId: 'c', operation: 'AdminGetUser', familyId: 'fam', result: 'done', correlationId: id,
  });

  it('RF-BKO-AUDIT-002 C01: reads what was written, newest first, across days and pages, both ends included', async () => {
    const { client, queries } = fakeTable();
    const trail = new DynamoAuditTrail(client, 'audit');
    const written = [record('now', 0), record('b', 1000), record('a', 1000), record('e', 2000), record('old', 3 * DAY), record('older', 20 * DAY)];
    for (const r of [...written].reverse()) await trail.append(r);
    await trail.append(record('outside', 20 * DAY + 1));
    const read: AuditRecord[] = [];
    for await (const r of trail.read({ from: new Date(START.getTime() - 20 * DAY), to: START })) read.push(r);
    expect(read).toEqual(written);
    // One partition for each of the 21 days, and the second page of today.
    expect(queries).toHaveLength(22);
    expect(queries.every((q) => q.ScanIndexForward === false && q.TableName === 'audit')).toBe(true);
  });

  it('finds nothing in a period that ends before it starts, also within the same day', async () => {
    const { client, queries } = fakeTable();
    const read: AuditRecord[] = [];
    for await (const r of new DynamoAuditTrail(client, 'audit').read({ from: START, to: new Date(START.getTime() - 60_000) })) read.push(r);
    expect(read).toEqual([]);
    expect(queries).toEqual([]);
  });

  it('stops reading when the caller has enough', async () => {
    const { client, queries } = fakeTable();
    const trail = new DynamoAuditTrail(client, 'audit');
    await trail.append(record('now', 0));
    for await (const r of trail.read({ from: new Date(START.getTime() - 700 * DAY), to: START })) {
      expect(r.id).toBe('now');
      break;
    }
    expect(queries.length).toBeLessThanOrEqual(8);
  });
});

describe('exported files in S3', () => {
  it('RF-BKO-AUDIT-002 C03: keeps the file under audit/ and signs a link of five minutes', async () => {
    const sent: Input[] = [];
    const client = new S3Client({ region: 'us-east-1', credentials: { accessKeyId: 'test', secretAccessKey: 'test' } });
    client.send = (async (command: unknown) => void sent.push((command as Command).input)) as unknown as typeof client.send;
    const { url, expiresAt } = await new S3ExportStore('exports', { now: () => START }, client).put('trilha.csv', 'a,b');
    expect(sent).toEqual([{ Bucket: 'exports', Key: expect.stringMatching(/^audit\/[0-9a-f-]{36}\/trilha\.csv$/), Body: 'a,b', ContentType: 'text/csv; charset=utf-8', ContentDisposition: 'attachment; filename="trilha.csv"' }]);
    const link = new URL(url);
    expect([link.protocol, link.pathname.endsWith(sent[0]?.Key as string), link.searchParams.get('X-Amz-Expires')]).toEqual(['https:', true, '300']);
    expect(expiresAt).toEqual(new Date(START.getTime() + 5 * 60_000));
  });
});

describe('configuration', () => {
  it('refuses memory outside local and an incomplete AWS environment', async () => {
    expect(() => loadConfig({ SERVICE_ENV: 'dev', STORE: 'memory' })).toThrow('only allowed in local/test');
    expect(() => loadConfig({ SERVICE_ENV: 'dev', OPERATOR_POOL_ID: 'p' })).toThrow('OPERATOR_CLIENTS, BACKOFFICE_CONTROL_TABLE, BACKOFFICE_AUDIT_TABLE');
    const complete = { OPERATOR_POOL_ID: 'p', BACKOFFICE_CONTROL_TABLE: 'c', BACKOFFICE_AUDIT_TABLE: 'a', OPERATOR_CLIENTS: '{}' };
    expect(() => loadConfig({ SERVICE_ENV: 'dev', ...complete })).toThrow('EXPORT_BUCKET');
    await expect(createContainer(testConfig)).rejects.toThrow('ADR-0067');
  });

  it('reads the channel of each client', () => {
    const vars = { SERVICE_ENV: 'dev', OPERATOR_POOL_ID: 'p', BACKOFFICE_CONTROL_TABLE: 'c', BACKOFFICE_AUDIT_TABLE: 'a', EXPORT_BUCKET: 'e', OPERATOR_CLIENTS: '{"abc":"web"}' };
    expect(loadConfig(vars)).toMatchObject({ store: 'dynamodb', operators: { userPoolId: 'p', channels: { abc: 'web' } } });
  });
});
