import AdminGetUser from '@mfp/contracts/family/admin/queries/AdminGetUser.v1.json' with { type: 'json' };
import AdminGetUserDataExport from '@mfp/contracts/family/admin/queries/AdminGetUserDataExport.v1.json' with { type: 'json' };
import type { Session } from '@mfp/admin-kit/core';
import { Ajv2020 } from 'ajv/dist/2020.js';
import { describe, expect, it } from 'vitest';
import { makeAdmin } from '../../command-side/tests/admin-helpers.ts';
import { createAdminDataExport } from '../src/application/admin-data-export.ts';
import { createAdminRecords } from '../src/application/admin-records.ts';
import { PEOPLE, makeHarness } from './helpers.ts';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const { userId } = PEOPLE.marina;
const as = (operatorId: string) => ({ operator: { operatorId } }) as Session;

const setup = async () => {
  const h = await makeHarness();
  await h.commands.familyWithMembers();
  const { act, exports } = makeAdmin(h.commands);
  const { done } = await act('AdminExportUserData', { userId, privacyRequest: { number: 'LGPD-78', receivedAt: '2026-12-20', dueAt: '2027-01-04' } }, { as: 'rafa' });
  await h.sync();
  const { clock } = h.commands;
  const get = createAdminDataExport(exports, clock);
  const { exportId } = done.body.result as { exportId: string };
  const others = async () => {
    for (const service of ['nutrition', 'health', 'planner', 'notifications', 'agent'] as const) await exports.put(exportId, service, null);
  };
  const after = (ms: number) => void (clock.current = new Date(clock.now().getTime() + ms));
  return { exportId, others, after, startedAt: clock.now(), read: (operatorId = 'rafa') => get({ exportId }, as(operatorId)), record: () => createAdminRecords(h.views, clock, {}).getUser({ userId }) };
};

const expectContract = (contract: { properties: { result: object } }, result: unknown) => {
  const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(contract.properties.result);
  expect(validate(result), JSON.stringify(validate.errors)).toBe(true);
};

describe('[RF-BKO-ACAO-007] the file with the data of an account', () => {
  it('[RF-BKO-ACAO-007] C01 is ready when every service has written its part, for 7 days', async () => {
    const { read, others, after, startedAt } = await setup();
    const waiting = await read();
    expect(waiting).toMatchObject({ status: 'preparing', download: null, parts: [{ service: 'family', status: 'ready' }, { status: 'pending' }, { status: 'pending' }, { status: 'pending' }, { status: 'pending' }, { status: 'pending' }] });
    expectContract(AdminGetUserDataExport, waiting);
    await others();
    const ready = await read();
    expect(ready).toMatchObject({ status: 'ready', download: { expiresAt: new Date(startedAt.getTime() + 7 * DAY).toISOString() } });
    expectContract(AdminGetUserDataExport, ready);
    after(7 * DAY);
    const expired = await read();
    expect(expired).toMatchObject({ status: 'expired', download: null });
    expectContract(AdminGetUserDataExport, expired);
  });

  it('[RF-BKO-ACAO-007] C01 only who made it reaches it', async () => {
    const { read, others } = await setup();
    await others();
    await expect(read('ana')).rejects.toMatchObject({ code: 'export-not-found' });
  });

  it('[RF-BKO-ACAO-007] C01 says so when a part does not come, and still takes it later', async () => {
    const { read, others, after } = await setup();
    after(31 * MINUTE);
    expect(await read()).toMatchObject({ status: 'failed', parts: [{ status: 'ready' }, { status: 'failed' }, { status: 'failed' }, { status: 'failed' }, { status: 'failed' }, { status: 'failed' }] });
    await others();
    expect(await read()).toMatchObject({ status: 'ready' });
  });

  it('[RF-BKO-ACAO-007] C02 the record shows the request and its deadline while there is a file', async () => {
    const { record, after, exportId } = await setup();
    const shown = await record();
    expect(shown.openPrivacyRequests).toEqual([{ number: 'LGPD-78', receivedAt: '2026-12-20', dueAt: '2027-01-04', exportId }]);
    expectContract(AdminGetUser, shown);
    after(7 * DAY);
    expect((await record()).openPrivacyRequests).toEqual([]);
  });
});
