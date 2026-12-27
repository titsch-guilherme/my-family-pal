import { expect, it } from 'vitest';
import { MemoryControlsStore } from '../../src/adapters/outbound/memory/memory-controls-store.ts';
import { MemorySettingsStore } from '../../src/adapters/outbound/memory/memory-settings-store.ts';
import { MemoryUsageRepository } from '../../src/adapters/outbound/memory/memory-usage-repository.ts';
import type { CapException, Pause } from '../../src/domain/team-controls.ts';
import { NOW } from '../helpers.ts';
import { adminContractErrors } from './contract.ts';
import { makeAdmin } from './world.ts';

const SETTINGS = 'AdminGetAssistantUsageSettings';
const CONTROLS = 'AdminListAssistantControls';
const families = Array.from({ length: 150 }, (_, i) => `fam-${i}`);
const decision = (familyId: string) => ({ familyId, familyName: familyId, until: null, reasonCategory: 'other', reasonText: 'caso 4911', setBy: 'Rafa', setAt: NOW.toISOString() });

class ManyControls extends MemoryControlsStore {
  override exceptions = (): Promise<CapException[]> => Promise.resolve(families.map((id) => ({ ...decision(id), monthlyCapUsd: 6 })));
  override pauses = (): Promise<Pause[]> => Promise.resolve(families.map((id) => ({ ...decision(id), scope: 'family', userId: null, userName: null })));
}

const world = () => makeAdmin({ settings: new MemorySettingsStore(), usage: new MemoryUsageRepository(), controls: new ManyControls() });

it.each([
  [SETTINGS, 'exceptions'],
  [CONTROLS, 'pauses'],
] as const)('[RF-BKO-MCP-006] C03 %s gives at most 100 items of %s and a cursor to the others', async (name, list) => {
  const admin = world();
  const first = (await admin.query('bia', name)).body;
  expect(first[list]).toHaveLength(100);
  expect(adminContractErrors(name, first)).toEqual([]);
  const second = (await admin.query('bia', name, `?cursor=${first.nextCursor}`)).body;
  expect(second.nextCursor).toBeNull();
  expect(adminContractErrors(name, second)).toEqual([]);
  expect([...first[list], ...second[list]].map(({ familyId }) => familyId)).toEqual(families);
  expect((await admin.query('bia', name, '?cursor=other')).status).toBe(400);
});

it('gives the alerts after the last pause', async () => {
  const admin = world();
  await admin.usage.addSignal({ at: NOW.toISOString(), familyId: 'fam-1', familyName: 'fam-1', userId: 'ana', userName: 'Ana', serviceRefusals: 5, executorBlocks: 0, limitedRequests: 0 });
  const first = (await admin.query('bia', CONTROLS)).body;
  expect(first.alerts).toEqual([]);
  const second = (await admin.query('bia', CONTROLS, `?cursor=${first.nextCursor}`)).body;
  expect(second.pauses).toHaveLength(50);
  expect(second.alerts).toMatchObject([{ kind: 'service-refusals', userId: 'ana' }]);
});
