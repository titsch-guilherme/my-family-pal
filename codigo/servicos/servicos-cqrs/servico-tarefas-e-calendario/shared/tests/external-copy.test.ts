import { describe, expect, it } from 'vitest';
import { copySk, externalId, isStale, placeOf, type EventWhen, type ExternalCopy, type SyncState } from '../src/index.ts';
import { DynamoExternalCopy } from '../src/dynamodb/index.ts';
import { MemoryExternalCopy } from '../src/memory/index.ts';
import { FakeDynamo } from './fake-dynamo.ts';

const ref = { familyId: 'F', calendarId: 'C-0' };
const other = { familyId: 'F2', calendarId: 'C-0' };
const day = (startDate: string, endDate = startDate): EventWhen => ({ allDay: true, startDate, endDate });
const put = (when: EventWhen, hash: string) => {
  const sk = copySk(when, hash);
  return { sk, digest: `d-${hash}`, event: { id: '', title: hash, when, location: null, notes: null, recurring: false } };
};
const state = (nextAt: string): SyncState => ({ calendarId: 'C-0', lastSyncedAt: null, failingSince: null, reauthRequired: false, cursor: {}, madeFrom: 'full:1', readAllAt: null, triedAt: nextAt, nextAt, failures: 0, quiet: 0, announced: false });

const stores: ReadonlyArray<readonly [string, () => ExternalCopy]> = [
  ['DynamoDB', () => new DynamoExternalCopy(Object.assign(new FakeDynamo(), { pageSize: 10 }), 'read')],
  ['memory', () => new MemoryExternalCopy()],
];

describe.each(stores)('copy of a connected calendar in %s', (_name, create) => {
  it('finds by day, long events too, one calendar and one family at a time', async () => {
    const copy = create();
    await copy.write(ref, [put(day('2026-12-24'), 'today'), put(day('2026-11-20', '2027-01-10'), 'trip'), put(day('2026-12-20', '2026-12-25'), 'week'), put(day('2027-02-01'), 'later')], []);
    await copy.write(other, [put(day('2026-12-24'), 'others')], []);
    const titles = async (from: string, to: string) => (await copy.events('F', 'C-0', from, to)).map((e) => e.title).sort();
    expect(await titles('2026-12-24', '2026-12-24')).toEqual(['today', 'trip', 'week']);
    expect(await titles('2027-02-01', '2027-02-28')).toEqual(['later', 'trip']);
    const id = externalId('C-0', copySk(day('2026-12-24'), 'today'));
    expect(await copy.event('F', id)).toMatchObject({ id, title: 'today' });
    expect(await copy.event('F2', id)).toBeUndefined();
    expect(await copy.event('F', 'not-one')).toBeUndefined();
  });

  it('keeps digests and state, says what is due and forgets everything', async () => {
    const copy = create();
    const events = Array.from({ length: 30 }, (_, i) => put(day('2026-12-24'), `e${i}`));
    await copy.write(ref, events, []);
    await copy.write(ref, [], [events[0]?.sk as string]);
    expect(await copy.digests(ref)).toEqual(new Map(events.slice(1).map(({ sk, digest }) => [sk, digest])));
    await copy.putState(ref, state('2026-12-24T10:00:00.000Z'));
    await copy.putState(other, state('2026-12-24T12:00:00.000Z'));
    expect(await copy.due(new Date('2026-12-24T11:00:00Z'))).toEqual([ref]);
    expect(await copy.state(ref)).toEqual(state('2026-12-24T10:00:00.000Z'));
    expect(await copy.statuses('F')).toHaveLength(1);
    await copy.forget(ref);
    expect([await copy.digests(ref), await copy.state(ref), await copy.statuses('F'), await copy.due(new Date('2027-01-01'))]).toEqual([new Map(), undefined, [], [other]]);
  });
});

it('the id of an event says where its copy is, and fits the contract', () => {
  const id = externalId('01JFWQ7Z8M9N0P1Q2R3S4T5V6W-249', copySk(day('2026-12-24'), 'a'.repeat(20)));
  expect(id.length).toBeLessThanOrEqual(64);
  expect(placeOf(id)).toEqual({ calendarId: '01JFWQ7Z8M9N0P1Q2R3S4T5V6W-249', sk: `S2026-12-24~${'a'.repeat(20)}` });
  expect(placeOf('01JFWQ7Z8M9N0P1Q2R3S4T5V6W')).toBeUndefined();
});

it('a calendar is out of date only after more than 24 hours', () => {
  const now = new Date('2026-12-24T12:00:00Z');
  expect([isStale(null, now), isStale('2026-12-23T12:00:00Z', now), isStale('2026-12-23T11:59:59Z', now)]).toEqual([false, false, true]);
});
