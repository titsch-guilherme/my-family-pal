import { MemoryItemRepository } from '../src/adapters/outbound/memory/memory-item-repository.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';

export const FAMILY = '01JF8Y0000000000000000FAM1';
export const OTHER_FAMILY = '01JF8Y0000000000000000FAM2';
export const KEY = '0e5a3f5e-6c1a-4f7e-9a0e-3b1f0f1d2c3b';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
};

export const devActor = (userId = 'user-1', memberships: Record<string, string> = { [FAMILY]: 'admin' }): string =>
  JSON.stringify({ userId, memberships });

export const makeApp = async () => {
  const items = new MemoryItemRepository();
  let seq = 0;
  const container = await createContainer(testConfig, {
    items,
    clock: { now: () => new Date('2026-12-07T12:00:00.000Z') },
    ids: { next: () => `ID${String(++seq).padStart(24, '0')}` },
  });
  return { app: buildApp(container), items };
};
