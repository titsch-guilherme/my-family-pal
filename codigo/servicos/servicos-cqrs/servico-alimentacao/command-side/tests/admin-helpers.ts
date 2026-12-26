import type { AuditWriter } from '@mfp/admin-kit';
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, MemoryReveals, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { MemoryBaseCatalog } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { buildAdminApp } from '../src/main/admin-app.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { NOW, commandUrl, makeHarness, testConfig } from './helpers.ts';

export const REASON = { category: 'data-correction', text: 'Caso 4821' } as const;

/** The families' app and the operators' app over the same store, as in the service. */
export const makeAdminHarness = async (baseFoods = seedBaseFoods(), writer?: AuditWriter) => {
  const family = await makeHarness(baseFoods);
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const reveals = new MemoryReveals();
  let seq = 0;
  const app = buildAdminApp(
    {
      config: { ...testConfig, logLevel: 'info' },
      store: family.store,
      baseCatalog: new MemoryBaseCatalog(baseFoods),
      directory: family.directory,
      reveals,
      idempotencyStore: new InMemoryIdempotencyStore(),
      admin: {
        claims: headerClaims,
        operators: localOperatorAccounts,
        channels: { [LOCAL_WEB_CLIENT]: 'web' },
        calls: new MemoryCallCounter(),
        confirmations: new MemoryConfirmationStore(),
        connections: new MemoryConnectionStore(),
        trail: writer ?? trail,
        clock: { now: () => new Date(NOW) },
        ids: { next: () => `ADM${String(++seq).padStart(23, '0')}` },
      },
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  const admin = async (as: string, name: string, body: object, idempotencyKey = `admin-key-${String(++seq).padStart(6, '0')}`) => {
    const answer = await app.inject({ method: 'POST', url: commandUrl(name), payload: body, headers: { [DEV_CLAIMS_HEADER]: devClaims(as, NOW), 'idempotency-key': idempotencyKey } });
    return { status: answer.statusCode, body: answer.json(), retryAfter: answer.headers['retry-after'] };
  };
  const preview = (as: string, name: string, body: object) => admin(as, name, { reason: REASON, ...body, dryRun: true });
  /** Both steps, as the frontend and the scripts do them. */
  const confirm = async (as: string, name: string, body: object) => {
    const first = await preview(as, name, body);
    if (first.status !== 200) throw new Error(`${name} -> ${first.status} ${JSON.stringify(first.body)}`);
    const done = await admin(as, name, { reason: REASON, ...body, confirmationId: first.body.result.confirmationId });
    return { ...done, effect: first.body.result.effect as string };
  };
  return { ...family, routes: app.printRoutes(), admin, preview, confirm, trail, logs, reveals };
};
