// The reveal over HTTP, with the session, the reason, the two steps and the trail of `@mfp/admin-kit`.
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { Headers } from '@mfp/contracts';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { InMemoryExports, InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { DynamoRevealStore } from '../src/adapters/outbound/dynamodb/dynamo-reveal-store.ts';
import type { RevealCommit } from '../src/ports/reveal-store.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { commandUrl, makeHarness, testConfig } from './helpers.ts';

const REASON = { category: 'support', text: 'Atendimento: meta errada' };

const setup = async () => {
  const h = await makeHarness();
  const ids = await h.familyWithMembers();
  const saved: RevealCommit[] = [];
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const { clock } = h;
  let seq = 0;
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      repo: h.repo,
      sessions: { endSessions: async () => {} },
      accesses: { listAccesses: async () => [] },
      exports: new InMemoryExports(),
      reveals: { save: async (commit) => void saved.push(commit) },
      idempotencyStore: new InMemoryIdempotencyStore(),
      admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids: { next: () => `01ADMIN${++seq}` } },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  const send = async (body: object, as = 'bia') => {
    const answer = await app.inject({
      method: 'POST',
      url: commandUrl('AdminRevealSensitiveData'),
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, clock.now()), [Headers.idempotencyKey]: `reveal-key-${++seq}` },
      payload: body,
    });
    return { status: answer.statusCode, body: answer.json() };
  };
  const reveal = async (memberId: string) => {
    const body = { familyId: ids.familyId, memberId, reason: REASON };
    const preview = await send({ ...body, dryRun: true });
    return { preview, done: await send({ ...body, confirmationId: preview.body.result.confirmationId }) };
  };
  return { ids, saved, trail, logs, clock, send, reveal };
};

describe('[RF-BKO-VISAO-005] reveal of the sensitive data of a member', () => {
  it('C01 opens them to that operator for 30 minutes, and the trail says what was revealed and why', async () => {
    const { ids, saved, trail, logs, clock, reveal } = await setup();
    const { preview, done } = await reveal(ids.marinaId);
    expect(preview.body.result.effect).toContain('Marina');
    expect(done).toMatchObject({ status: 200, body: { result: { revealedUntil: new Date(clock.now().getTime() + 30 * 60_000).toISOString() } } });
    const data = { familyId: ids.familyId, memberId: ids.marinaId, operatorId: 'bia', revealedUntil: done.body.result.revealedUntil };
    expect(saved).toMatchObject([{ reveal: data, event: { type: 'SensitiveDataRevealed', data }, meta: { actorType: 'admin' } }]);
    expect(trail.records.map((r) => r.result)).toEqual(['requested', 'done']);
    const record = trail.records.at(-1);
    expect(record).toMatchObject({ operatorId: 'bia', familyId: ids.familyId, target: { type: 'member', id: ids.marinaId, label: 'Marina' }, reason: REASON });
    expect(record?.changes).toEqual([{ field: 'revealedData', after: expect.arrayContaining(['macroTargets', 'workoutHistory']) }]);
    expect(logs.join('')).not.toMatch(/meta errada|Marina/);
  });

  it('C02 asks for the reason and marks the data of a dependent in the trail', async () => {
    const { ids, saved, trail, send, reveal } = await setup();
    expect(await send({ familyId: ids.familyId, memberId: ids.liaId, dryRun: true })).toMatchObject({ status: 400, body: { code: 'reason_required' } });
    await reveal(ids.liaId);
    expect(saved).toHaveLength(1);
    expect(trail.records.at(-1)?.changes).toContainEqual({ field: 'dependentData', after: true });
    expect(trail.records.at(-1)?.target).toEqual({ type: 'member', id: ids.liaId });
  });

  it('reveals nothing without the confirmation, nor for a member who is not in the family', async () => {
    const { ids, saved, send } = await setup();
    const body = { familyId: ids.familyId, memberId: ids.marinaId, reason: REASON };
    expect(await send(body)).toMatchObject({ status: 400, body: { code: 'confirmation_required' } });
    expect(await send({ ...body, memberId: 'M-NONE', dryRun: true })).toMatchObject({ status: 404 });
    expect(await send({ ...body, familyId: 'F-NONE', dryRun: true })).toMatchObject({ status: 404 });
    expect(saved).toEqual([]);
  });

  it('refuses who only curates the catalog', async () => {
    const { ids, saved, send } = await setup();
    expect(await send({ familyId: ids.familyId, memberId: ids.marinaId, reason: REASON, dryRun: true }, 'caio')).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
    expect(saved).toEqual([]);
  });
});

describe('trail of a reveal', () => {
  it('[RF-BKO-AUDIT-001] C03 Revelação: keeps which groups were revealed and that they are of a dependent, without the values', async () => {
    const { ids, trail, reveal } = await setup();
    await reveal(ids.liaId);
    expect(trail.records.at(-1)).toMatchObject({ operation: 'AdminRevealSensitiveData', target: { type: 'member', id: ids.liaId }, familyId: ids.familyId, reason: REASON, result: 'done' });
    expect(trail.records.at(-1)?.changes).toEqual([
      { field: 'revealedData', after: expect.arrayContaining(['macroTargets', 'workoutHistory']) },
      { field: 'dependentData', after: true },
    ]);
  });
});

describe('DynamoRevealStore', () => {
  const NOW = new Date('2026-12-08T12:00:00.000Z');
  const reveal = { familyId: 'F1', memberId: 'M1', operatorId: 'bia', revealedUntil: '2026-12-08T12:30:00.000Z' };
  const commit: RevealCommit = {
    reveal,
    event: { type: 'SensitiveDataRevealed', major: 1, eventId: 'E1', subject: 'family/F1', aggregateId: 'F1', familyId: 'F1', occurredAt: NOW.toISOString(), data: reveal },
    meta: { correlationId: 'c1', traceparent: 'tp', causationId: 'k1', actorType: 'admin' },
    idempotency: { scope: 'bia', key: 'k1', operation: 'AdminRevealSensitiveData', fingerprint: 'f', status: 200, body: {}, createdAt: NOW.toISOString(), expiresAt: 1 },
  };

  it('writes the reveal, which the table drops when it is over, with its event and the idempotency record', async () => {
    const sent: { input: { TransactItems: { Put: { Item: Record<string, unknown> } }[] } }[] = [];
    await new DynamoRevealStore({ send: async (command) => void sent.push(command as never) }, 'T', () => NOW).save(commit);
    expect(sent[0]?.input.TransactItems.map((i) => i.Put.Item)).toMatchObject([
      { PK: 'IDEMP#bia#k1' },
      { PK: 'FAMILY#F1', SK: 'REVEAL#M1#bia', ...reveal, expiresAt: Date.parse(reveal.revealedUntil) / 1000 },
      { PK: 'FAMILY#F1', SK: 'EVENT#E1', detailType: 'mfp.family.SensitiveDataRevealed.v1', detail: { actortype: 'admin', data: reveal } },
    ]);
  });

  it('tells a repeated request from any other failure', async () => {
    const failing = (Code: string) =>
      new DynamoRevealStore({ send: async () => Promise.reject(Object.assign(new Error('cancelled'), { name: 'TransactionCanceledException', CancellationReasons: [{ Code }, {}, {}] })) }, 'T', () => NOW);
    await expect(failing('ConditionalCheckFailed').save(commit)).rejects.toThrow(DuplicateRequestError);
    await expect(failing('ThrottlingError').save(commit)).rejects.toThrow('cancelled');
  });
});
