import { describe, expect, it } from 'vitest';
import { CognitoOperatorDirectory } from '../src/adapters/outbound/cognito/cognito-operator-directory.ts';
import { CognitoPasskeyCounter } from '../src/adapters/outbound/cognito/cognito-passkey-counter.ts';
import { DynamoAuditTrail } from '../src/adapters/outbound/dynamodb/dynamo-audit-trail.ts';
import { createDynamoControlStores } from '../src/adapters/outbound/dynamodb/dynamo-control-stores.ts';
import { deactivateOperator } from '../src/application/commands.ts';
import type { Session } from '../src/application/session.ts';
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
    ListWebAuthnCredentialsCommand: ({ AccessToken }) => ({ Credentials: AccessToken === 'token-of-bia' ? [{}, {}] : [] }),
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
    const { adminLock } = createDynamoControlStores(fakeDynamo().client, 'control');
    const { execute } = deactivateOperator({ operators, adminLock });
    await expect(execute({ operatorId: 'sub-1' }, { operator: admin } as unknown as Session)).rejects.toMatchObject({ code: 'last_platform_admin' });
    for (const operatorId of ['sub-2', admin.email]) await expect(execute({ operatorId }, { operator: admin } as unknown as Session)).rejects.toMatchObject({ code: 'operator_not_found' });
    expect(users.get('sub-2')?.enabled).toBe(true);
  });

  it('asks for a new sign-in when Cognito no longer takes the token', async () => {
    const revoked = { send: () => Promise.reject(named('NotAuthorizedException')) };
    await expect(new CognitoPasskeyCounter(revoked).count('token')).rejects.toMatchObject({ status: 401 });
  });

  it('counts the passkeys of the holder of the token', async () => {
    expect(await new CognitoPasskeyCounter(fakeCognito().client).count('token-of-bia')).toBe(2);
  });
});

/** Keeps items and applies the conditions the stores rely on. */
const fakeDynamo = () => {
  const items = new Map<string, Record<string, unknown>>();
  const sent: Input[] = [];
  const failed = () => named('ConditionalCheckFailedException');
  return {
    items,
    sent,
    client: {
      async send(command: unknown) {
        const { constructor, input } = command as Command;
        sent.push(input);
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
        if (constructor.name === 'DeleteCommand') {
          const ok = values[':owner']
            ? saved?.owner === values[':owner']
            : saved && saved.operatorId === values[':operator'] && saved.fingerprint === values[':fingerprint'] && (saved.expiresAt as number) > values[':now']!;
          if (!ok) throw failed();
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

  it('spends a confirmation once and only for its operator, parameters and time', async () => {
    const { confirmations } = createDynamoControlStores(fakeDynamo().client, 'control');
    await confirmations.save({ id: 'c1', operatorId: 'rafa', fingerprint: 'f', expiresAt: later(1000) });
    expect(await confirmations.consume('c1', 'bia', 'f', START)).toBe(false);
    expect(await confirmations.consume('c1', 'rafa', 'g', START)).toBe(false);
    expect(await confirmations.consume('c1', 'rafa', 'f', later(1000))).toBe(false);
    expect(await confirmations.consume('c1', 'rafa', 'f', START)).toBe(true);
    expect(await confirmations.consume('c1', 'rafa', 'f', START)).toBe(false);
  });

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
    await activity.put('bia', { lastAccessAt: START, passkeys: 2 });
    expect(await activity.get('bia')).toEqual({ lastAccessAt: START, passkeys: 2 });
    expect(await activity.get('caio')).toBeUndefined();
    const record = { scope: 'bia', key: 'k', operation: 'X', fingerprint: 'f', status: 200, body: {}, createdAt: START.toISOString(), expiresAt: START.getTime() / 1000 + 60 };
    await idempotency.save(record);
    expect(await idempotency.find('bia', 'k')).toEqual(record);
    at = later(60_000);
    expect(await idempotency.find('bia', 'k')).toBeUndefined();
  });
});

describe('audit table', () => {
  it('only adds, in the partition of the day, for two years', async () => {
    const db = fakeDynamo();
    await new DynamoAuditTrail(db.client, 'audit').append({
      id: 'r1', at: START, operatorId: 'rafa', roles: ['platform-admin'], channel: 'web', clientId: 'c', operation: 'AdminListOperators', result: 'done', correlationId: 'x',
    });
    expect(db.sent[0]).toMatchObject({
      TableName: 'audit',
      ConditionExpression: 'attribute_not_exists(PK)',
      Item: { PK: 'DAY#2026-12-23', SK: '2026-12-23T12:00:00.000Z#r1', operatorId: 'rafa', result: 'done', at: START.toISOString() },
    });
    const { expiresAt } = db.sent[0]?.Item as { expiresAt: number };
    expect(new Date(expiresAt * 1000).toISOString().slice(0, 7)).toBe('2028-12');
  });
});

describe('configuration', () => {
  it('refuses memory outside local and an incomplete AWS environment', async () => {
    expect(() => loadConfig({ SERVICE_ENV: 'dev', STORE: 'memory' })).toThrow('only allowed in local/test');
    expect(() => loadConfig({ SERVICE_ENV: 'dev', USER_POOL_ID: 'p' })).toThrow('CONTROL_TABLE, AUDIT_TABLE, OPERATOR_CLIENTS');
    await expect(createContainer(testConfig)).rejects.toThrow('ADR-0067');
  });

  it('reads the channel of each client', () => {
    const vars = { SERVICE_ENV: 'dev', USER_POOL_ID: 'p', CONTROL_TABLE: 'c', AUDIT_TABLE: 'a', OPERATOR_CLIENTS: '{"abc":"web"}' };
    expect(loadConfig(vars)).toMatchObject({ store: 'dynamodb', channels: { abc: 'web' } });
  });
});
