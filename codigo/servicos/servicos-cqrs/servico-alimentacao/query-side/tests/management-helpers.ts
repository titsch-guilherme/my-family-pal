import { DEV_CLAIMS_HEADER, LOCAL_WEB_CLIENT, MemoryAuditWriter, MemoryCallCounter, MemoryConfirmationStore, MemoryConnectionStore, devClaims, headerClaims, localOperatorAccounts } from '@mfp/admin-kit/local';
import { MemoryManagedBaseCatalog } from '../src/adapters/outbound/memory/memory-managed-base-catalog.ts';
import { MemoryBatchReports, MemoryCatalogBatches } from '../src/adapters/outbound/memory/memory-catalog-batches.ts';
import { MemoryFoodSuggestions } from '../src/adapters/outbound/memory/memory-food-suggestions.ts';
import type { BrandedProducts } from '../src/ports/branded-products.ts';
import type { FoodSuggestions } from '../src/ports/food-suggestions.ts';
import type { HistoryEntry, ManagedBaseFood } from '../src/domain/base-catalog.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { buildManagementApp } from '../src/main/management.ts';
import type { ManagedBaseCatalog } from '../src/ports/base-catalog-management.ts';
import { testConfig } from './helpers.ts';

export const NOW = new Date('2026-12-24T12:00:00.000Z');
export const LOADED = '2026-12-15T02:15:00.000Z';

export const managedFood = (changes: Partial<ManagedBaseFood> = {}): ManagedBaseFood => ({
  ...seedBaseFoods()[0]!,
  origin: 'usda',
  version: 1,
  loadedAt: LOADED,
  updatedAt: LOADED,
  ...changes,
});

/** The operators' queries over memory; every seed operator may read (RN-BKO-CATBASE-001). */
export const makeManagement = (foods: ReadonlyArray<ManagedBaseFood>, history: Record<string, HistoryEntry[]> = {}, catalog: ManagedBaseCatalog = new MemoryManagedBaseCatalog(foods, history), batches = new MemoryCatalogBatches(), suggestions: FoodSuggestions = new MemoryFoodSuggestions(), brands?: BrandedProducts) => {
  const trail = new MemoryAuditWriter();
  const logs: string[] = [];
  const app = buildManagementApp(
    { ...testConfig, logLevel: 'info' },
    { claims: headerClaims, operators: localOperatorAccounts, channels: { [LOCAL_WEB_CLIENT]: 'web' }, calls: new MemoryCallCounter(), confirmations: new MemoryConfirmationStore(), connections: new MemoryConnectionStore(), trail, clock: { now: () => NOW }, catalog, batches, reports: new MemoryBatchReports(), suggestions, ...(brands ? { brands } : {}) },
    { logStream: { write: (line) => void logs.push(line) } },
  );
  /** `inHeader`: parameters the contract keeps out of the URL. */
  const query = async (name: string, params: Record<string, string>, inHeader?: object, as = 'caio') => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/nutrition/v1/queries/${name}?${new URLSearchParams(params).toString()}`,
      headers: { [DEV_CLAIMS_HEADER]: devClaims(as, NOW), ...(inHeader ? { 'x-mfp-admin-params': Buffer.from(JSON.stringify(inHeader)).toString('base64url') } : {}) },
    });
    return { status: response.statusCode, body: response.json() };
  };
  return { query, trail: trail.records, logs };
};
