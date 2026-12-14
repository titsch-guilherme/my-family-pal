import type { CloudEvent } from '@mfp/contracts';
import { MemoryItemViewRepository } from '../src/adapters/outbound/memory/memory-item-view-repository.ts';
import { buildApp } from '../src/main/app.ts';
import type { Config } from '../src/main/config.ts';
import { createLocalContainer as createContainer } from '../src/main/local.ts';
import { ITEM_CREATED_TYPE } from '../src/application/project-item-created.ts';

export const FAMILY = '01JF8Y0000000000000000FAM1';
export const OTHER_FAMILY = '01JF8Y0000000000000000FAM2';

export const testConfig: Config = {
  env: 'test',
  store: 'memory',
  tableName: undefined,
  port: 0,
  version: 'test',
  logLevel: 'silent',
  pseudonymSecret: 'test-secret',
};

export const devActor = (userId = 'user-1', memberships: Record<string, string> = { [FAMILY]: 'member' }): string =>
  JSON.stringify({ userId, memberships });

/** Evento `ItemCreated` no envelope CloudEvent, como o command-side o grava no outbox. */
export const itemCreated = (
  overrides: { eventId?: string; itemId?: string; familyId?: string; name?: string; version?: number } = {},
): CloudEvent => {
  const itemId = overrides.itemId ?? 'ITEM1';
  return {
    specversion: '1.0',
    id: overrides.eventId ?? 'EVT1',
    source: 'mfp/template-servico',
    type: ITEM_CREATED_TYPE,
    time: '2026-12-07T12:00:00.000Z',
    datacontenttype: 'application/json',
    subject: `item/${itemId}`,
    familyid: overrides.familyId ?? FAMILY,
    aggregateid: itemId,
    correlationid: 'corr-1',
    actortype: 'user',
    data: { itemId, name: overrides.name ?? 'Arroz', quantity: 1, version: overrides.version ?? 1 },
  };
};

export const makeApp = async () => {
  const items = new MemoryItemViewRepository();
  const container = await createContainer(testConfig, { items });
  return { app: buildApp(container), container, items };
};
