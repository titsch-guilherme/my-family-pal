import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { Headers } from '@mfp/contracts';
import { InMemoryExports, InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { commandUrl, testConfig, type Harness } from './helpers.ts';

export const REASON = { category: 'abuse', text: 'Caso 4821' };

interface Sender {
  readonly as?: string;
  readonly key?: string;
  readonly signedInAt?: Date;
}

/** The commands of the operators over the same state as the families' app, with a user pool that records the sign-outs. */
export const makeAdmin = (h: Harness) => {
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const signedOut: string[] = [];
  const accesses = new Map<string, string[]>();
  const exports = new InMemoryExports();
  const pool = { failing: false };
  let seq = 0;
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      repo: h.repo,
      sessions: {
        async endSessions(userId) {
          if (pool.failing) throw new Error('throttled');
          signedOut.push(userId);
        },
      },
      reveals: { save: async () => {} },
      accesses: { listAccesses: async (userId) => (accesses.get(userId) ?? []).map((lastUsedAt) => ({ lastUsedAt })) },
      exports,
      idempotencyStore: new InMemoryIdempotencyStore(),
      admin: {
        claims: headerClaims,
        operators: localOperatorAccounts,
        channels: { [LOCAL_WEB_CLIENT]: 'web' },
        calls: new MemoryCallCounter(),
        confirmations: new MemoryConfirmationStore(),
        connections: new MemoryConnectionStore(),
        trail,
        clock: h.clock,
        ids: { next: () => `01ADMIN${String(++seq).padStart(6, '0')}` },
      },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  /** `signedInAt`: when the operator used the passkey; just now, unless the test says so. */
  const send = async (name: string, body: object, { as = 'bia', key = `admin-key-${++seq}`, signedInAt = h.clock.now() }: Sender = {}) => {
    const answer = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, signedInAt), [Headers.idempotencyKey]: key },
      payload: body,
    });
    return { status: answer.statusCode, body: answer.json() };
  };
  /** Both steps: the preview and its confirmation. */
  const act = async (name: string, target: object, { key, ...who }: Sender = {}) => {
    const body = { ...target, reason: REASON };
    const preview = await send(name, { ...body, dryRun: true }, who);
    const confirmation = { ...body, confirmationId: preview.body.result?.confirmationId ?? 'none' };
    return { preview, confirmation, done: preview.status === 200 ? await send(name, confirmation, { ...who, ...(key ? { key } : {}) }) : preview };
  };
  return { trail, logs, signedOut, accesses, exports, pool, send, act };
};
