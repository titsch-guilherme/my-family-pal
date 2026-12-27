import type { IdempotencyRecord } from '@mfp/service-kit';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { DynamoControlsStore } from '../../src/adapters/outbound/dynamodb/admin/dynamo-controls-store.ts';
import { DynamoSettingsStore, DynamoUsageSettingsReader } from '../../src/adapters/outbound/dynamodb/admin/dynamo-settings-store.ts';
import { DynamoUsageLedger } from '../../src/adapters/outbound/dynamodb/admin/dynamo-usage-ledger.ts';
import { DynamoUsageRepository } from '../../src/adapters/outbound/dynamodb/dynamo-usage-repository.ts';
import { DEFAULT_SETTINGS, settingsOf } from '../../src/domain/usage-settings.ts';
import type { SettingsUpdate } from '../../src/ports/admin/settings-store.ts';
import { FakeTable } from '../fake-table.ts';

const NOW = new Date('2026-12-08T13:30:00.000Z');
const last = { at: NOW.toISOString(), by: 'Rafa' };

const record = (key: string): IdempotencyRecord => ({ scope: 'rafa', key, operation: 'x', fingerprint: 'f', status: 200, body: { key }, createdAt: last.at, expiresAt: Math.floor(Date.now() / 1_000) + 60 });
const capChange = (version: number, current: number, key = `key-${version}`): SettingsUpdate => ({
  settings: { ...DEFAULT_SETTINGS, monthlyCapUsd: current },
  lastChanges: { monthlyCap: last },
  version,
  changeId: `0${version}`,
  changes: [{ ...last, setting: 'monthlyCap', field: null, familyId: null, previous: 3, current, channel: 'web', reason: 'caso 1' }],
  idempotency: record(key),
});

describe('settings in the table of the agent', () => {
  it('start with the defaults, and a change is read by the chat', async () => {
    const table = new FakeTable([]);
    const [store, reader] = [new DynamoSettingsStore(table, 'agente'), new DynamoUsageSettingsReader(table, 'agente')];
    expect(await reader.read()).toEqual(DEFAULT_SETTINGS);
    expect(await store.inForce()).toEqual({ settings: DEFAULT_SETTINGS, lastChanges: {}, version: 0 });
    expect(await store.update(capChange(0, 4))).toBe(true);
    expect((await reader.read()).monthlyCapUsd).toBe(4);
    expect(await store.inForce()).toMatchObject({ lastChanges: { monthlyCap: last }, version: 1 });
    expect(await store.find('rafa', 'key-0')).toMatchObject({ body: { key: 'key-0' } });
    expect(await store.find('bia', 'key-0')).toBeUndefined();
  });

  it('two changes from the same version: only the first goes in, and the history has only it', async () => {
    const store = new DynamoSettingsStore(new FakeTable([]), 'agente');
    await store.update(capChange(0, 4));
    expect(await store.update({ ...capChange(0, 5), idempotency: record('other-key') })).toBe(false);
    expect(await store.update(capChange(1, 5))).toBe(true);
    expect(await store.update({ ...capChange(1, 6), idempotency: record('third-key') })).toBe(false);
    await expect(store.update(capChange(2, 6, 'key-1'))).rejects.toBeInstanceOf(DuplicateRequestError);
    expect((await store.changes(10)).items.map(({ current }) => current)).toEqual([5, 4]);
  });

  it('gives the history in pages, the newest first', async () => {
    const store = new DynamoSettingsStore(new FakeTable([]), 'agente');
    for (let version = 0; version < 3; version += 1) await store.update(capChange(version, 4 + version));
    const first = await store.changes(2);
    expect(first.items.map(({ current }) => current)).toEqual([6, 5]);
    expect(await store.changes(2, first.nextCursor as string)).toEqual({ items: [expect.objectContaining({ current: 4, reason: 'caso 1' })], nextCursor: null });
  });

  it('a value out of its range is not used: the default is (RN-BKO-USOIA-007)', () => {
    expect(settingsOf({ monthlyCapUsd: 50, requestLimits: { toolCalls: 0, modelCalls: '9', durationSeconds: 90 } })).toEqual({
      monthlyCapUsd: 3,
      requestLimits: { ...DEFAULT_SETTINGS.requestLimits, durationSeconds: 90 },
    });
  });
});

describe('use of the families in the table of the agent', () => {
  it('what the chat counts is what the team reads, whatever the number of pages', async () => {
    const table = new FakeTable([], 1);
    const [usage, ledger] = [new DynamoUsageRepository(table, 'agente'), new DynamoUsageLedger(table, 'agente')];
    await usage.addFamilyUse({ familyId: 'a', familyName: 'Souza' }, NOW, { microUsd: 100, cut: 'toolCalls' });
    await usage.addFamilyUse({ familyId: 'a', familyName: 'Souza Lima' }, NOW, { microUsd: 50 });
    await usage.addFamilyUse({ familyId: 'b', familyName: 'Andrade' }, NOW, { microUsd: 0, cut: 'monthlyCap' });
    await usage.addFamilyUse({ familyId: 'a', familyName: 'Souza Lima' }, new Date('2026-12-01T00:00:00Z'), { microUsd: 0, cut: 'duration' });
    await usage.addFamilyUse({ familyId: 'a', familyName: 'Souza Lima' }, new Date('2026-11-30T00:00:00Z'), { microUsd: 7 });
    const a = { familyId: 'a', familyName: 'Souza Lima', microUsd: 150, cuts: { toolCalls: 1, duration: 1 } };
    expect(await ledger.families('2026-12')).toEqual([a, { familyId: 'b', familyName: 'Andrade', microUsd: 0, cuts: { monthlyCap: 1 } }]);
    expect(await ledger.families('2026-12', 'a')).toEqual([a]);
    expect(await ledger.cutsSince('2026-12-02')).toEqual({ toolCalls: 1, monthlyCap: 1 });
    expect(await ledger.cutsSince('2026-12-01')).toEqual({ toolCalls: 1, monthlyCap: 1, duration: 1 });
  });
});

describe('exceptions and pauses in the table of the agent', () => {
  const decision = { familyId: 'fam-1', familyName: 'Família de Guilherme', until: null, reasonCategory: 'abuse', reasonText: 'caso 1', setBy: 'Rafa', setAt: last.at };
  const exception = { ...decision, monthlyCapUsd: 6 };
  const inHistory = (id: string, previous: number | null, current: number | null) => ({
    changeId: id,
    entry: { at: decision.setAt, by: 'Rafa', setting: 'familyException' as const, field: null, familyId: 'fam-1', previous, current, channel: 'web' as const, reason: 'caso 4821' },
  });
  const family = { ...decision, scope: 'family', userId: null, userName: null } as const;
  const person = { ...decision, scope: 'user', userId: 'guilherme', userName: 'Guilherme' } as const;

  it('keeps one for each family or person, and gives the chat the ones of who asks', async () => {
    const store = new DynamoControlsStore(new FakeTable([], 1), 'agente');
    expect(await store.setException(exception, { previous: undefined, idempotency: record('1'), ...inHistory('01', null, 6) })).toBe(true);
    expect(await store.setPause(family, { previous: undefined, idempotency: record('2') })).toBe(true);
    expect(await store.setPause(person, { previous: undefined, idempotency: record('3') })).toBe(true);
    expect(await store.controlsOf('fam-1', 'guilherme')).toEqual({ exception, pauses: [family, person] });
    expect(await store.controlsOf('fam-1', 'ana')).toEqual({ exception, pauses: [family] });
    expect(await store.controlsOf('fam-2', 'bruno')).toEqual({ exception: undefined, pauses: [] });
    expect([await store.exceptions(), await store.pauses()]).toEqual([[exception], [family, person]]);
  });

  it('a change made from an old copy does not go in, and the same command goes in once', async () => {
    const table = new FakeTable([]);
    const store = new DynamoControlsStore(table, 'agente');
    const next = { ...exception, monthlyCapUsd: 8, setAt: '2026-12-09T10:00:00.000Z' };
    await store.setException(exception, { previous: undefined, idempotency: record('1'), ...inHistory('01', null, 6) });
    expect(await store.setException(next, { previous: undefined, idempotency: record('2'), ...inHistory('02', null, 8) })).toBe(false);
    expect(await store.setException(next, { previous: exception, idempotency: record('3'), ...inHistory('03', 6, 8) })).toBe(true);
    expect(await store.removeException({ previous: exception, idempotency: record('4'), ...inHistory('04', 8, null) })).toBe(false);
    await expect(store.removeException({ previous: next, idempotency: record('3'), ...inHistory('03', 8, null) })).rejects.toBeInstanceOf(DuplicateRequestError);
    expect(await store.removeException({ previous: next, idempotency: record('5'), ...inHistory('05', 8, null) })).toBe(true);
    expect(await store.exceptions()).toEqual([]);
    // Only what was written is in the history (RN-BKO-USOIA-005).
    const { items } = await new DynamoSettingsStore(table, 'agente').changes(10);
    expect(items.map(({ previous, current }) => [previous, current])).toEqual([[8, null], [6, 8], [null, 6]]);
  });
});
