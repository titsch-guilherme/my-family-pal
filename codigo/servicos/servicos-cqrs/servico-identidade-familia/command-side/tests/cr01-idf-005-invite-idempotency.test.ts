import { Headers } from '@mfp/contracts';
import type { IdempotencyRecord, IdempotencyStore } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { hashInviteToken } from '../src/adapters/outbound/crypto/invite-tokens.ts';
import { MemoryIdentityRepository } from '../src/adapters/outbound/memory/memory-identity-repository.ts';
import { buildApp } from '../src/main/app.ts';
import { createLocalContainer } from '../src/main/local.ts';
import type { Commit } from '../src/ports/identity-repository.ts';
import { PEOPLE, TERMS, commandUrl, testConfig } from './helpers.ts';

/** Repository that keeps the idempotency record of each commit, as the DynamoDB one writes it in the transaction. */
class RecordingRepository extends MemoryIdentityRepository {
  readonly records = new Map<string, IdempotencyRecord>();
  override async commit(commit: Commit): Promise<void> {
    await super.commit(commit);
    this.records.set(`${commit.idempotency.scope}#${commit.idempotency.key}`, commit.idempotency);
  }
}

const transactionalStore = (repo: RecordingRepository): IdempotencyStore => ({
  mode: 'transactional',
  find: async (scope, key) => repo.records.get(`${scope}#${key}`),
  save: () => Promise.reject(new Error('transactional')),
});

describe('cr01 IDF-005 o registro de idempotência não guarda o link do convite (RN-IDF-CONVITE-006, ADR-0041)', () => {
  it('[RF-IDF-CONVITE-001] keeps only the sealed token and replays the same link on a retry', async () => {
    const repo = new RecordingRepository();
    const token = `token-0001-${'x'.repeat(32)}`;
    const container = await createLocalContainer(testConfig, {
      repo,
      idempotencyStore: transactionalStore(repo),
      tokens: { generate: () => ({ token, tokenHash: hashInviteToken(token) }), hash: hashInviteToken },
    });
    const app = buildApp(container);
    const send = (name: string, body: object, key: string) =>
      app.inject({
        method: 'POST',
        url: commandUrl(name),
        headers: { 'x-dev-actor': JSON.stringify({ ...PEOPLE.guilherme, memberships: {} }), [Headers.idempotencyKey]: key },
        payload: body,
      });

    await send('RegisterUserAccount', { termsVersion: TERMS }, 'key-000001');
    const { familyId } = (await send('CreateFamily', { name: 'Casa' }, 'key-000002')).json().result;
    const first = await send('CreateInvite', { familyId, invitedName: 'Marina' }, 'key-000003');
    expect(first.json().result.url).toBe(`https://dev.my-family-pal.com/invite/${token}`);

    const record = repo.records.get(`${PEOPLE.guilherme.userId}#key-000003`);
    expect(JSON.stringify(record)).not.toContain(token);
    expect(record?.body).toMatchObject({ result: { sealedLink: { tokenHash: hashInviteToken(token) } } });

    const retry = await send('CreateInvite', { familyId, invitedName: 'Marina' }, 'key-000003');
    expect(retry.statusCode).toBe(200);
    expect(retry.headers['idempotent-replayed']).toBe('true');
    expect(retry.json()).toEqual(first.json());
  });
});
