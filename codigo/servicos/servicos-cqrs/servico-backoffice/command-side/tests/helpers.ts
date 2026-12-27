import type { Operator } from '@mfp/admin-kit/core';
import { DEV_CLAIMS_HEADER, LOCAL_MCP_CLIENT, LOCAL_WEB_CLIENT } from '@mfp/admin-kit/local';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { MemoryOwnPasskeys } from '../src/adapters/outbound/memory/memory-backoffice.ts';
import { createLocalAdapters, createLocalContainer } from '../src/main/local.ts';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  operators: undefined,
  exportBucket: undefined,
  port: 0,
  version: 'test',
  logLevel: 'info',
  pseudonymSecret: 'test-secret',
  testOperatorKey: 'k'.repeat(48),
  mcpClients: { [LOCAL_MCP_CLIENT]: { name: 'Claude Code', redirect: 'http://localhost:8765/callback' } },
};

export const START = new Date('2026-12-23T12:00:00.000Z');
export const MINUTE = 60_000;
export const REASON = { category: 'other', text: 'Mudou de time' };

/** Newest first, a day apart. */
const passkeysOf = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `pk-${count - i}`, name: `Passkey ${count - i}`, createdAt: new Date(START.getTime() - (i + 1) * 24 * 60 * MINUTE) }));

/** Both apps over the same memory, with a clock the test moves. `as` is who calls, signed in `signedInAgo` ms ago. */
export const makeApi = async ({ passkeys = 1 } = {}) => {
  const clock = { at: new Date(START), now() { return new Date(this.at); }, advance(ms: number) { this.at = new Date(this.at.getTime() + ms); } };
  const adapters = { ...createLocalAdapters(clock), passkeys: new MemoryOwnPasskeys(passkeysOf(passkeys)) };
  const container = await createLocalContainer(testConfig, { adapters, clock });
  const logs: string[] = [];
  const extras = { logStream: { write: (line: string) => void logs.push(line) } };
  const commands = buildApp(container, 'command', extras);
  const queries = buildApp(container, 'query', extras);
  let key = 0;

  const headers = (as: string, signedInAgo = 0, claims: Record<string, unknown> = {}) => ({
    [DEV_CLAIMS_HEADER]: JSON.stringify({
      sub: as, client_id: LOCAL_WEB_CLIENT, token_use: 'access', amr: '[swk]', origin_jti: `${as}-web`, auth_time: String((clock.now().getTime() - signedInAgo) / 1000), ...claims,
    }),
  });
  const command = (as: string, name: string, body: object, { signedInAgo = 0, idempotencyKey = `test-key-${++key}`, claims = {} }: { signedInAgo?: number; idempotencyKey?: string; claims?: Record<string, unknown> } = {}) =>
    commands.inject({ method: 'POST', url: `/api/backoffice/v1/commands/${name}`, payload: body, headers: { ...headers(as, signedInAgo, claims), 'idempotency-key': idempotencyKey } });
  const query = (as: string, name: string, { search = '', signedInAgo = 0, claims = {} } = {}) =>
    queries.inject({ method: 'GET', url: `/api/backoffice/v1/queries/${name}${search}`, headers: headers(as, signedInAgo, claims) });
  /** Both steps, as the frontend does them. */
  const confirm = async (as: string, name: string, body: object, options: { signedInAgo?: number } = {}) => {
    const preview = await command(as, name, { ...body, dryRun: true }, options);
    if (preview.statusCode !== 200) return preview;
    return command(as, name, { ...body, confirmationId: preview.json().result.confirmationId }, options);
  };
  const test = (name: string, body: object, given: string | undefined = testConfig.testOperatorKey) =>
    commands.inject({ method: 'POST', url: `/api/backoffice/v1/commands/${name}`, payload: body, headers: given ? { 'x-mfp-test-key': given } : {} });
  const operator = async (id: string) => (await adapters.operators.find(id)) as Operator;
  return { ...adapters, clock, logs, commands, queries, command, query, confirm, test, operator };
};
