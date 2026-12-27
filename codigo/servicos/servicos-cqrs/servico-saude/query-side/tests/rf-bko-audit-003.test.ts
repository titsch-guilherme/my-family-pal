// What the operators do in this service stays in the trail: records are only added, each with the day it expires.
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts, recordedTrail, yearsKept } from '@mfp/admin-kit/local';
import { describe, expect, it } from 'vitest';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { FAMILY, makeHarness, queryUrl, testConfig } from './helpers.ts';

const setup = async () => {
  const { read, clock } = await makeHarness();
  const { trail, writes } = recordedTrail();
  let seq = 0;
  const app = buildAdminApp({
    config: testConfig,
    read,
    admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => `r${++seq}` } },
  });
  await app.inject({
    url: `${queryUrl('AdminGetMemberData')}?${new URLSearchParams({ familyId: FAMILY, memberId: 'marina' })}`,
    headers: { [DEV_CLAIMS_HEADER]: devClaims('bia', clock.now()) },
  });
  return { routes: app.printRoutes(), writes };
};

describe('[RF-BKO-AUDIT-003] the trail cannot be changed and expires', () => {
  it('C01 has no operation on the trail, and only adds records to it', async () => {
    const { routes, writes } = await setup();
    expect(routes).not.toMatch(/audit/i);
    expect(writes.length).toBeGreaterThan(0);
    for (const { command, condition } of writes) expect([command, condition]).toEqual(['PutCommand', 'attribute_not_exists(PK)']);
  });

  it('C02 marks each record to be deleted after 2 years', async () => {
    const { writes } = await setup();
    expect(writes.map(yearsKept)).toEqual(writes.map(() => 2));
    expect(writes.length).toBeGreaterThan(0);
  });
});
