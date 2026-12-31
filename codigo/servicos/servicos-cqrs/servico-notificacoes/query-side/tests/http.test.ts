import GetReminderPreferences from '@mfp/contracts/notifications/queries/GetReminderPreferences.v1.json' with { type: 'json' };
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { choicesKey, deviceKey, familyAccessKey, memberKey, userAccessKey } from '@mfp/servico-notificacoes-shared';
import { MemoryTable } from '@mfp/servico-notificacoes-shared/memory';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../src/main/app.ts';
import { loadConfig } from '../src/main/config.ts';
import { createContainer } from '../src/main/container.ts';
import { createLocalContainer } from '../src/main/local.ts';

const config = loadConfig({ SERVICE_ENV: 'test', LOG_LEVEL: 'silent' });
const setup = async (items: object[] = []) => {
  const table = new MemoryTable();
  for (const Item of [{ ...memberKey('F1', 'm1'), memberId: 'm1', userId: 'U1', active: true }, { ...memberKey('F1', 'm2'), memberId: 'm2', userId: 'U2', active: false }, ...items]) await table.send(new PutCommand({ TableName: 't', Item }));
  const app = buildApp(createLocalContainer(config, { client: table }));
  return (userId: string | undefined, query = 'familyId=F1') =>
    app.inject({ url: `/api/notifications/v1/queries/GetReminderPreferences?${query}`, headers: userId ? { 'x-dev-actor': JSON.stringify({ userId, type: 'user', memberships: { F1: 'member' } }) } : {} });
};
const valid = new Ajv2020({ strict: false }).compile(GetReminderPreferences.properties.result);

describe('GetReminderPreferences (RF-TAR-LEMBRETE-005)', () => {
  it('who never chose has everything on, the details visible and no device', async () => {
    const res = await (await setup())('U1');
    expect(res.json()).toEqual({ chores: true, events: true, hideDetails: false, devices: [] });
    expect(valid(res.json())).toBe(true);
  });

  it('gives the choices and the devices of the caller, never the token', async () => {
    const get = await setup([
      { ...choicesKey('U1'), chores: false, events: true, hideDetails: true, version: 3 },
      { ...deviceKey('U1', 'phone-0001'), deviceId: 'phone-0001', platform: 'ios', pushToken: 'secret' },
      { ...deviceKey('U2', 'phone-0002'), deviceId: 'phone-0002', platform: 'ios', pushToken: 'secret' },
    ]);
    const res = await get('U1', 'familyId=F1&versions=choices/U1:3');
    expect(res.json()).toEqual({ chores: false, events: true, hideDetails: true, devices: [{ deviceId: 'phone-0001', platform: 'ios' }] });
    expect(valid(res.json())).toBe(true);
    expect(res.body).not.toContain('secret');
  });

  it('refuses who is not signed in, who left the family and a request without a family', async () => {
    const get = await setup();
    expect((await get(undefined)).statusCode).toBe(401);
    expect((await get('U2')).statusCode).toBe(403);
    expect((await get('U1', '')).statusCode).toBe(400);
  });

  it('[RF-BKO-ACAO-001] [RF-BKO-ACAO-002] refuses a blocked account and a blocked family, and answers once unblocked', async () => {
    for (const key of [userAccessKey('U1'), familyAccessKey('F1')]) {
      const refused = await (await setup([{ ...key, blocked: true }]))('U1');
      expect(refused.statusCode).toBe(403);
      expect(refused.json()).toMatchObject({ code: 'account-blocked' });
      expect((await (await setup([{ ...key, blocked: false }]))('U1')).statusCode).toBe(200);
    }
  });

  it('the AWS composition refuses the memory store (ADR-0067)', () => {
    expect(() => createContainer(config)).toThrow('ADR-0067');
  });
});
