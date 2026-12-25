import { createServiceApp, ulid } from '@mfp/service-kit';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import type { OperatorAccounts } from '../src/core.ts';
import { createAdminApi } from '../src/index.ts';
import { DEV_CLAIMS_HEADER, LOCAL_MCP_CLIENT, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '../src/local/index.ts';

export const START = new Date('2026-12-24T12:00:00.000Z');
export const MINUTE = 60_000;
export const REASON = { category: 'support', text: 'Caso 4821' };

export const encoded = (params: unknown): Record<string, string> => ({ 'x-mfp-admin-params': Buffer.from(JSON.stringify(params), 'utf8').toString('base64url') });

/** One side of a service of the families' data, with the kit over memory and a clock the test moves. */
export const makeSide = (side: 'command' | 'query', operators: OperatorAccounts = localOperatorAccounts, clientId = LOCAL_WEB_CLIENT) => {
  const clock = { at: START, now() { return this.at; }, advance(ms: number) { this.at = new Date(this.at.getTime() + ms); } };
  const trail = new MemoryAuditWriter();
  const confirmations = new MemoryConfirmationStore();
  const connections = new MemoryConnectionStore();
  const logs: string[] = [];
  const app = createServiceApp({
    service: `servico-x-${side}`,
    side,
    env: 'test',
    version: 'test',
    authentication: 'own',
    pseudonymSecret: 'test-secret',
    logStream: { write: (line: string) => void logs.push(line) },
    ...(side === 'command' ? { idempotencyStore: new InMemoryIdempotencyStore() } : {}),
  });
  const admin = createAdminApi(app, {
    slug: 'family', major: 1, claims: headerClaims, operators, channels: { [LOCAL_WEB_CLIENT]: 'web', [LOCAL_MCP_CLIENT]: 'mcp' }, calls: new MemoryCallCounter(), connections, confirmations, trail, clock, ids: { next: () => ulid() },
  });
  /** `amr` as the authorizer of the API hands it over: how the operators signed in. */
  const login = { amr: '[swk]' };
  const signedIn = (as: string) => ({ [DEV_CLAIMS_HEADER]: devClaims(as, START, clientId, login.amr) });
  let key = 0;
  return {
    admin,
    app,
    clock,
    login,
    confirmations,
    connections,
    trail,
    logs,
    query: (as: string, name: string, search = '', headers: Record<string, string> = {}) =>
      app.inject({ method: 'GET', url: `/api/family/v1/queries/${name}${search}`, headers: { ...signedIn(as), ...headers } }),
    command: (as: string, name: string, payload: object) =>
      app.inject({ method: 'POST', url: `/api/family/v1/commands/${name}`, payload, headers: { ...signedIn(as), 'idempotency-key': `test-key-${++key}` } }),
  };
};
