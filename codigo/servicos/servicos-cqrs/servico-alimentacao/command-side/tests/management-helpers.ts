import type { ProblemDetails } from '@mfp/contracts';
import type { AuditRecord } from '@mfp/admin-kit/core';
import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { InMemoryIdempotencyStore } from '@mfp/service-kit/local';
import { MemoryBaseCatalogStore } from '../src/adapters/outbound/memory/memory-base-catalog-store.ts';
import { MemoryBatchFiles, MemoryBatchQueue, MemoryCatalogBatchStore } from '../src/adapters/outbound/memory/memory-catalog-batch-store.ts';
import { MemoryFoodSuggestions } from '../src/adapters/outbound/memory/memory-food-suggestions.ts';
import { lineShape } from '../src/adapters/outbound/contract/line-shape.ts';
import { catalogBatchWorker } from '../src/application/catalog-batch-worker.ts';
import type { BaseCatalogStore } from '../src/ports/base-catalog-store.ts';
import type { BaseItem } from '../src/domain/base-catalog.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { buildManagementApp } from '../src/main/management.ts';
import { NOW, testConfig } from './helpers.ts';

export const YOGURT = 'alimento-iogurte-natural-integral';
export const JUICE = 'alimento-suco-de-laranja';
export const REASON = { category: 'data-correction', text: 'Rótulo novo' };

/** The operators' commands over memory: Caio is a curator, Rafa an administrator, Bia works in support. */
export const makeManagement = (items: ReadonlyArray<BaseItem> = seedBaseFoods(), ownersIn?: (catalog: BaseCatalogStore) => Pick<BaseCatalogStore, 'ownersOf'>) => {
  const batches = new MemoryCatalogBatchStore();
  const suggestions = new MemoryFoodSuggestions();
  const catalog = new MemoryBaseCatalogStore(items, batches, suggestions);
  const files = new MemoryBatchFiles();
  const queue = new MemoryBatchQueue();
  const time = { now: NOW };
  const clock = { now: () => time.now };
  let id = 0;
  const ids = { next: () => `01TEST${String(++id).padStart(20, '0')}` };
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const app = buildManagementApp(
    { ...testConfig, logLevel: 'info' },
    {
      claims: headerClaims,
      operators: localOperatorAccounts,
      channels: { [LOCAL_WEB_CLIENT]: 'web' },
      calls: new MemoryCallCounter(),
      confirmations: new MemoryConfirmationStore(),
      connections: new MemoryConnectionStore(),
      trail,
      clock,
      ids,
      catalog,
      ...(ownersIn ? { owners: ownersIn(catalog) } : {}),
      batches,
      files,
      queue,
      suggestions,
      idempotencyStore: new InMemoryIdempotencyStore(),
    },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  let key = 0;
  const command = async (as: string, name: string, payload: object, idempotencyKey = `management-key-${++key}`) => {
    const response = await app.inject({
      method: 'POST',
      url: `/api/nutrition/v1/commands/${name}`,
      payload,
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, time.now), 'idempotency-key': idempotencyKey },
    });
    return { status: response.statusCode, body: response.json() as Partial<ProblemDetails> & { code?: string; result?: Record<string, unknown> } };
  };
  /** Both steps, as the dashboard does them. */
  const confirm = async (as: string, name: string, payload: object) => {
    const preview = await command(as, name, { ...payload, dryRun: true });
    return preview.status === 200 ? command(as, name, { ...payload, confirmationId: preview.body.result?.confirmationId }) : preview;
  };
  const worker = catalogBatchWorker({ catalog, batches, files, queue, clock, ids, shape: lineShape });
  /** Delivers the messages of the queue, and the ones they send, until none is left. */
  const drain = async () => {
    for (let step = queue.steps.shift(); step; step = queue.steps.shift()) await worker.run(step);
  };
  return { batches, suggestions, files, queue, worker, drain, time, catalog, trail: trail.records as ReadonlyArray<AuditRecord>, logs, command, confirm };
};
