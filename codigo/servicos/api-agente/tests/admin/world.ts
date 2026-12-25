import { devClaims, DEV_CLAIMS_HEADER, headerClaims, LOCAL_WEB_CLIENT, localOperatorAccounts, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore } from '@mfp/admin-kit/local';
import { ulid, type IdempotencyStore } from '@mfp/service-kit';
import { MemorySettingsStore } from '../../src/adapters/outbound/memory/memory-settings-store.ts';
import { MemoryUsageRepository } from '../../src/adapters/outbound/memory/memory-usage-repository.ts';
import { buildAdminApp } from '../../src/main/admin-app.ts';
import type { SettingsStore } from '../../src/ports/admin/settings-store.ts';
import type { UsageLedger } from '../../src/ports/admin/usage-ledger.ts';
import type { UsageRepository } from '../../src/ports/usage-repository.ts';
import type { UsageSettingsReader } from '../../src/ports/usage-settings.ts';
import { NOW } from '../helpers.ts';

export const REASON = { category: 'other', text: 'calibração após 30 dias' };

export interface Stores {
  readonly settings: SettingsStore & IdempotencyStore & UsageSettingsReader;
  readonly usage: UsageLedger & UsageRepository;
}

/** The management operations over the stores the chat uses, with Rafa (administrator), Bia (support) and Caio (curator). */
export const makeAdmin = ({ settings, usage }: Stores = { settings: new MemorySettingsStore(), usage: new MemoryUsageRepository() }) => {
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const container = {
    env: 'test',
    version: 'test',
    logLevel: 'info',
    pseudonymSecret: 'test-secret',
    logStream: { write: (line: string) => void logs.push(line) },
    claims: headerClaims,
    operators: localOperatorAccounts,
    channels: { [LOCAL_WEB_CLIENT]: 'web' as const },
    calls: new MemoryCallCounter(),
    confirmations: new MemoryConfirmationStore(),
    connections: new MemoryConnectionStore(),
    trail,
    clock: { now: () => NOW },
    ids: { next: () => ulid() },
    settings,
    usage,
  };
  const [commands, queries] = [buildAdminApp(container, 'command'), buildAdminApp(container, 'query')];
  const signedIn = (as: string, minutesAgo: number) => ({ [DEV_CLAIMS_HEADER]: devClaims(as, new Date(NOW.getTime() - minutesAgo * 60_000)) });
  let sent = 0;

  const query = async (as: string, name: string, search = '', reason?: object) => {
    const response = await queries.inject({
      url: `/api/agent/v1/queries/${name}${search}`,
      headers: { ...signedIn(as, 0), ...(reason ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify({ reason })).toString('base64url') } : {}) },
    });
    return { status: response.statusCode, body: response.json() };
  };
  const command = async (as: string, name: string, body: object, { key = `test-key-${++sent}`, minutesAgo = 0 } = {}) => {
    const response = await commands.inject({ method: 'POST', url: `/api/agent/v1/commands/${name}`, payload: { reason: REASON, ...body }, headers: { ...signedIn(as, minutesAgo), 'idempotency-key': key } });
    return { status: response.statusCode, body: response.json() };
  };
  const preview = (as: string, name: string, body: object) => command(as, name, { ...body, dryRun: true });
  /** Both steps, as the screen does them. */
  const change = async (as: string, name: string, body: object, options: { key?: string; minutesAgo?: number } = {}) =>
    command(as, name, { ...body, confirmationId: (await preview(as, name, body)).body.result?.confirmationId }, options);
  return { settings, usage, trail, logs, query, command, preview, change };
};

export const CAP = 'AdminSetAssistantMonthlyCap';
export const LIMITS = 'AdminSetAssistantRequestLimits';
