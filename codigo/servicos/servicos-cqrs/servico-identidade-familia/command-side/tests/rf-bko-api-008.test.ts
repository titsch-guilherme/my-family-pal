// Errors, limits and safe repetition of the management commands of the identity service (RF-BKO-API-008).
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { Headers } from '@mfp/contracts';
import { InMemoryExports, InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { describe, expect, it } from 'vitest';
import { createRevealSensitiveData } from '../src/application/reveal-sensitive-data.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import type { RevealCommit } from '../src/ports/reveal-store.ts';
import { commandUrl, makeHarness, testConfig } from './helpers.ts';

const setup = async () => {
  const { repo: families, clock, familyWithMembers } = await makeHarness();
  const { familyId, marinaId } = await familyWithMembers();
  const saved: RevealCommit[] = [];
  const trail = new MemoryAuditWriter();
  let seq = 0;
  const deps = { families, reveals: { save: async (commit: RevealCommit) => void saved.push(commit) }, clock, ids: { next: () => `01ADMIN${++seq}` } };
  const app = buildAdminApp({
    config: testConfig,
    repo: families,
    sessions: { endSessions: async () => {} },
    accesses: { listAccesses: async () => [] },
    reveals: deps.reveals,
    exports: new InMemoryExports(),
    idempotencyStore: new InMemoryIdempotencyStore(),
    admin: { ...deps, claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail },
  });
  const target = { familyId, memberId: marinaId, reason: { category: 'support', text: 'Caso 4821' } };
  const send = async (as: string, body: object, key = `reveal-key-${++seq}`) => {
    const answer = await app.inject({
      method: 'POST',
      url: commandUrl('AdminRevealSensitiveData'),
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, clock.now()), [Headers.idempotencyKey]: key },
      payload: { ...target, ...body },
    });
    return { status: answer.statusCode, body: answer.json(), retryAfter: answer.headers['retry-after'] };
  };
  return { deps, target, saved, trail, send };
};

describe('management commands of the identity service', () => {
  it('[RF-BKO-API-008] C01 Repetição com a mesma chave: answers the first result, and reveals nothing twice', async () => {
    const { saved, trail, send } = await setup();
    const { body } = await send('bia', { dryRun: true });
    const reveal = () => send('bia', { confirmationId: body.result.confirmationId }, 'same-key-000001');
    const first = await reveal();
    expect(first.status, JSON.stringify(first.body)).toBe(200);
    expect(await reveal()).toEqual(first);
    expect(saved).toHaveLength(1);
    expect(trail.records.filter(({ result }) => result === 'done')).toHaveLength(1);
  });

  it('[RF-BKO-API-008] C02 Limite de chamadas: the 21st call of the second is refused, and only that operator waits', async () => {
    const { trail, send } = await setup();
    const call = (as: string) => send(as, { dryRun: true });
    const answers = await Promise.all(Array.from({ length: 25 }, () => call('bia')));
    expect(answers.filter(({ status }) => status !== 429)).toHaveLength(20);
    expect(answers.at(-1)).toMatchObject({ status: 429, retryAfter: '1', body: { code: 'rate_limited' } });
    expect((await call('rafa')).status).not.toBe(429);
    expect(trail.records.filter(({ code }) => code === 'rate_limited')).toHaveLength(1);
  });

  it('[RF-BKO-API-008] C03 Formato de erro: the use case refuses with a stable code and status', async () => {
    const { deps, target } = await setup();
    await expect(createRevealSensitiveData(deps).preview({ ...target, memberId: 'nope' }, { operator: { operatorId: 'bia' } } as never)).rejects.toMatchObject({ code: expect.any(String), status: 404 });
  });

  it('[RF-BKO-API-008] C03 Formato de erro: every refusal is a problem, with the code and the correlation id', async () => {
    const { send } = await setup();
    const refusals = [
      [await send('caio', { dryRun: true }), 403, 'role_not_allowed'],
      [await send('bia', { dryRun: true, reason: undefined }), 400, 'reason_required'],
      [await send('bia', { dryRun: true, memberId: undefined }), 400, 'validation-failed'],
      [await send('bia', {}), 400, 'confirmation_required'],
    ] as const;
    for (const [{ status, body }, expected, code] of refusals) {
      expect(status, code).toBe(expected);
      expect(body).toMatchObject({ type: `https://my-family-pal.com/errors/${code}`, title: expect.any(String), status, code, detail: expect.any(String), correlationId: expect.any(String) });
    }
  });
});
