import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, MemoryReveals, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { FAMILY, commandUrl, makeHarness, minutes, testConfig } from './helpers.ts';

export const REASON = { category: 'data-correction', text: 'Caso 4821' } as const;

/** The families' app and the operators' app over the same documents, as in the service. */
export const makeAdminHarness = async () => {
  const family = await makeHarness();
  const { repo, directory, clock } = family;
  const trail = new MemoryAuditWriter();
  const reveals = new MemoryReveals();
  const logs: string[] = [];
  let seq = 0;
  const ids = { next: () => `ADM${String(++seq).padStart(6, '0')}` };
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      repo,
      directory,
      reveals,
      idempotencyStore: new InMemoryIdempotencyStore(),
      admin: { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock, ids },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  const admin = async (as: string, name: string, body: object, key = `admin-key-${String(++seq).padStart(6, '0')}`) => {
    const answer = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      payload: { familyId: FAMILY, reason: REASON, ...body },
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, clock.now()), 'idempotency-key': key },
    });
    return { status: answer.statusCode, body: answer.json(), retryAfter: answer.headers['retry-after'] };
  };
  const preview = (as: string, name: string, body: object) => admin(as, name, { ...body, dryRun: true });
  /** Both steps, as the frontend and the scripts do them. */
  const confirm = async (as: string, name: string, body: object) => {
    const first = await preview(as, name, body);
    if (first.status !== 200) throw new Error(`${name} -> ${first.status} ${JSON.stringify(first.body)}`);
    const done = await admin(as, name, { ...body, confirmationId: first.body.result.confirmationId });
    if (done.status !== 200) throw new Error(`${name} -> ${done.status} ${JSON.stringify(done.body)}`);
    return { ...done, effect: first.body.result.effect as string, target: first.body.result.target };
  };
  /** Bia, of the support, reveals the data of a member. */
  const reveal = (memberId: string, forMinutes = 30) => reveals.open(FAMILY, memberId, 'bia', new Date(clock.now().getTime() + minutes(forMinutes)));
  return { ...family, admin, preview, confirm, reveal, trail, logs, ids, reveals };
};
