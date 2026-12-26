// What the operators do in this service stays in the trail: records are only added, each with the day it expires.
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts, recordedTrail, yearsKept } from '@mfp/admin-kit/local';
import { Headers } from '@mfp/contracts';
import { InMemoryExports, InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { commandUrl, makeHarness, testConfig } from './helpers.ts';

const setup = async () => {
  const h = await makeHarness();
  const { familyId, marinaId } = await h.familyWithMembers();
  const { clock } = h;
  const { trail, writes } = recordedTrail();
  let seq = 0;
  const app = buildAdminApp({
    config: testConfig,
    repo: h.repo,
    sessions: { endSessions: async () => {} },
    accesses: { listAccesses: async () => [] },
    reveals: { save: async () => undefined },
    idempotencyStore: new InMemoryIdempotencyStore(),
    exports: new InMemoryExports(),
    admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => `r${++seq}` } },
  });
  const send = (body: object) =>
    app.inject({
      method: 'POST',
      url: commandUrl('AdminRevealSensitiveData'),
      headers: { [DEV_CLAIMS_HEADER]: devClaims('bia', clock.now()), [Headers.idempotencyKey]: `reveal-key-${++seq}` },
      payload: { familyId, memberId: marinaId, reason: { category: 'support', text: 'Caso 4821' }, ...body },
    });
  const preview = await send({ dryRun: true });
  await send({ confirmationId: preview.json().result.confirmationId });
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
