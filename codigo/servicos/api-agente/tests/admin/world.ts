import { devClaims, DEV_CLAIMS_HEADER, headerClaims, LOCAL_WEB_CLIENT, localOperatorAccounts, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore } from '@mfp/admin-kit/local';
import { ulid, type IdempotencyStore } from '@mfp/service-kit';
import { MemoryControlsStore } from '../../src/adapters/outbound/memory/memory-controls-store.ts';
import { MemorySettingsStore } from '../../src/adapters/outbound/memory/memory-settings-store.ts';
import { MemoryUsageRepository } from '../../src/adapters/outbound/memory/memory-usage-repository.ts';
import { buildAdminApp } from '../../src/main/admin-app.ts';
import type { ControlsStore } from '../../src/ports/admin/controls-store.ts';
import type { SettingsStore } from '../../src/ports/admin/settings-store.ts';
import type { UsageLedger } from '../../src/ports/admin/usage-ledger.ts';
import type { UsageRepository } from '../../src/ports/usage-repository.ts';
import type { TeamControlsReader } from '../../src/ports/team-controls.ts';
import type { UsageSettingsReader } from '../../src/ports/usage-settings.ts';
import { NOW } from '../helpers.ts';

export const REASON = { category: 'other', text: 'calibração após 30 dias' };

export interface Stores {
  readonly settings: SettingsStore & IdempotencyStore & UsageSettingsReader;
  readonly usage: UsageLedger & UsageRepository;
  readonly controls: ControlsStore & TeamControlsReader;
}

const memoryStores = (): Stores => {
  const settings = new MemorySettingsStore();
  return { settings, usage: new MemoryUsageRepository(), controls: new MemoryControlsStore(settings) };
};

/** The management operations over the stores the chat uses, with Rafa (administrator), Bia (support) and Caio (curator). */
export const makeAdmin = ({ settings, usage, controls }: Stores = memoryStores(), clock = { now: () => NOW }) => {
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
    clock,
    ids: { next: () => ulid() },
    settings,
    controls,
    usage,
  };
  const [commands, queries] = [buildAdminApp(container, 'command'), buildAdminApp(container, 'query')];
  const signedIn = (as: string, minutesAgo: number) => ({ [DEV_CLAIMS_HEADER]: devClaims(as, new Date(clock.now().getTime() - minutesAgo * 60_000)) });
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
  return { settings, usage, controls, trail, logs, query, command, preview, change };
};

export const CAP = 'AdminSetAssistantMonthlyCap';
export const EXCEPTION = 'AdminSetFamilyAssistantCapException';
export const NO_EXCEPTION = 'AdminRemoveFamilyAssistantCapException';
export const PAUSE = 'AdminSuspendAssistant';
export const RESUME = 'AdminResumeAssistant';
export const LIMITS = 'AdminSetAssistantRequestLimits';
