import { boardOf, loadWindow, type DirectoryMember } from '@mfp/servico-tarefas-e-calendario-shared';
import { DuplicateRequestError } from '@mfp/service-kit/errors';
import { describe, expect, it } from 'vitest';
import { FakeDynamo } from '../../shared/tests/fake-dynamo.ts';
import { DynamoIdempotencyStore } from '../src/adapters/outbound/dynamodb/dynamo-idempotency-store.ts';
import { DynamoMemberDirectory, DynamoTaskRepository } from '../src/adapters/outbound/dynamodb/dynamo-task-repository.ts';
import { DynamoReminderPlans } from '../src/adapters/outbound/dynamodb/dynamo-reminder-plans.ts';
import { SYSTEM, systemMeta } from '../src/application/system.ts';
import { Work } from '../src/domain/work.ts';
import { buildApp } from '../src/main/app.ts';
import { createLocalContainer } from '../src/main/local.ts';
import { ConcurrentUpdateError } from '../src/ports/task-repository.ts';
import { commandUrl, daily, DIRECTORY, FAMILY, testConfig, WED } from './helpers.ts';

const WRITE = 'mfp-test-servico-tarefas-e-calendario-write';
const READ = 'mfp-test-servico-tarefas-e-calendario-read';

/** The commands on the DynamoDB adapters, over a fake table. */
const setup = async () => {
  const db = new FakeDynamo();
  db.table(READ).set(`FAMILY#${FAMILY}|DIRECTORY`, { PK: `FAMILY#${FAMILY}`, SK: 'DIRECTORY', directoryVersion: 4, ...DIRECTORY });
  let now = new Date(`${WED}T15:00:00.000Z`);
  let keys = 0;
  // The board breaks ties by the series id, and two ULIDs of the same millisecond have no order.
  let created = 0;
  const repo = new DynamoTaskRepository(db, WRITE, () => now);
  const app = buildApp(
    await createLocalContainer(testConfig, {
      repo,
      directory: new DynamoMemberDirectory(db, READ),
      idempotencyStore: new DynamoIdempotencyStore(db, WRITE, () => now.getTime() / 1000),
      clock: { now: () => now },
      ids: { next: () => String((created += 1)).padStart(26, '0') },
    }),
  );
  const send = async (name: string, body: object, key = `key-${(keys += 1)}-000000`, person = 'guilherme') => {
    const response = await app.inject({
      method: 'POST',
      url: commandUrl(name),
      headers: { 'x-dev-actor': JSON.stringify({ userId: `U-${person}` }), 'idempotency-key': key },
      payload: { familyId: FAMILY, ...body },
    });
    return { status: response.statusCode, body: response.json() };
  };
  const board = async (date: string, today = date) =>
    boardOf(await loadWindow(repo, DIRECTORY, { from: date, to: date, today }), DIRECTORY.members[0] as DirectoryMember)[0]?.members[0]?.occurrences ?? [];
  return { db, repo, send, board, goTo: (date: string) => void (now = new Date(`${date}T15:00:00.000Z`)) };
};

const mine = { kind: 'members', memberIds: ['guilherme'] };

describe('DynamoDB adapters of the command side', () => {
  it('writes documents, outbox and idempotency in one transaction, and reads the board back page by page', async () => {
    const t = await setup();
    for (const title of ['A', 'B', 'C', 'D', 'E']) await t.send('CreateChore', { title, assignment: mine, date: WED });
    const [first] = await t.board(WED);
    expect((await t.board(WED)).map((o) => o.title)).toEqual(['A', 'B', 'C', 'D', 'E']);
    const before = t.db.sent.filter((s) => s.name === 'TransactWriteCommand').length;
    const reply = await t.send('CompleteTaskOccurrence', { occurrenceKey: first?.occurrenceKey, date: WED, today: WED });
    expect(reply.status).toBe(200);
    const writes = t.db.sent.filter((s) => s.name === 'TransactWriteCommand');
    expect(writes).toHaveLength(before + 1);
    expect((await t.board(WED)).map((o) => o.state)).toEqual(['done', 'todo', 'todo', 'todo', 'todo']);
    const event = [...t.db.table(WRITE).values()].find((i) => i.detailType === 'mfp.planner.TaskOccurrenceCompleted.v1');
    expect(event).toMatchObject({ entity: 'Event', expiresAt: Date.parse(`${WED}T15:00:00Z`) / 1000 + 90 * 86_400 });
  });

  it('a chore done late moves to the day it was done, and back when it is undone', async () => {
    const t = await setup();
    const { body } = await t.send('CreateChore', { title: 'A', assignment: mine, date: '2026-12-21' });
    const id = body.result.seriesId as string;
    const occurrenceKey = `${id}~2026-12-21~guilherme`;
    const stored = () => t.db.sortKeys(WRITE).filter((sk) => !sk.startsWith('EVENT#') && sk !== 'IDEMP');
    expect(stored()).toEqual([`OPEN#${id}`, `TASK#${id}`]);
    await t.send('CompleteTaskOccurrence', { occurrenceKey, date: WED, today: WED });
    expect(stored()).toEqual([`DAYDONE#${WED}~guilherme`, `MARK#2026-12-21#${occurrenceKey}`, `SHOWN#${WED}#${occurrenceKey}`, `TASK#${id}`]);
    t.goTo('2026-12-24');
    expect((await t.board(WED, '2026-12-24')).map((o) => o.state)).toEqual(['done']);
    expect(await t.board('2026-12-24')).toEqual([]);
    await t.send('ReopenTaskOccurrence', { occurrenceKey, today: '2026-12-24' });
    expect(stored()).toEqual([`DAYDONE#${WED}~guilherme`, `MARK#2026-12-21#${occurrenceKey}`, `OPEN#${id}`, `TASK#${id}`]);
    expect((await t.board('2026-12-24')).map((o) => o.state)).toEqual(['pending']);
  });

  it('an edit reads the marks ahead of the cut, and deleting everything leaves no copy on the board', async () => {
    const t = await setup();
    const { body } = await t.send('CreateRoutine', { title: 'A', memberIds: ['guilherme'], recurrence: daily, dayParts: ['morning'], startDate: WED });
    const id = body.result.seriesId as string;
    await t.send('SkipTaskOccurrence', { occurrenceKey: `${id}~2027-02-10~guilherme~morning`, today: WED });
    const edit = await t.send('UpdateTask', { seriesId: id, occurrenceKey: `${id}~${WED}~guilherme~morning`, scope: 'thisAndFollowing', changes: { title: 'B' }, today: WED, expectedVersion: 1 });
    const next = edit.body.result.newSeriesId as string;
    expect((await t.board('2027-02-10', WED)).map((o) => [o.title, o.state])).toEqual([['A', 'skipped']]);
    expect((await t.board('2027-02-11', WED)).map((o) => o.title)).toEqual(['B']);
    expect((await t.send('DeleteTask', { seriesId: next, scope: 'all', today: WED })).body.result).toBeUndefined();
    expect(t.db.sortKeys(WRITE)).not.toContain(`OPEN#${next}`);
    expect(await t.board('2027-02-11', WED)).toEqual([]);
  });

  it('the cost of the board does not grow with the history', async () => {
    const t = await setup();
    t.db.pageSize = 1000;
    const { body } = await t.send('CreateRoutine', { title: 'A', memberIds: ['guilherme'], recurrence: daily, dayParts: ['morning'], startDate: '2026-12-01' });
    for (let day = 16; day <= 22; day += 1) await t.send('CompleteTaskOccurrence', { occurrenceKey: `${body.result.seriesId}~2026-12-${day}~guilherme~morning`, date: `2026-12-${day}`, today: WED });
    t.db.sent.length = 0;
    await t.board(WED);
    // The active series, the marks of the day and the ones shown on it. Nothing by key: a routine has no past.
    expect(t.db.sent.map((s) => s.name)).toEqual(['QueryCommand', 'QueryCommand', 'QueryCommand']);
  });

  it('deletes every part of a divided task, found among all the series', async () => {
    const t = await setup();
    const { body } = await t.send('CreateRoutine', { title: 'A', memberIds: ['guilherme'], recurrence: daily, dayParts: ['morning'], startDate: '2026-12-01' });
    const seriesId = body.result.seriesId as string;
    await t.send('UpdateTask', { seriesId, scope: 'thisAndFollowing', changes: { title: 'B' }, today: WED, expectedVersion: 1, occurrenceKey: `${seriesId}~2026-12-24~guilherme~morning` });
    expect(await t.repo.everyTask(FAMILY)).toHaveLength(2);
    expect((await t.send('DeleteTask', { seriesId, scope: 'all', today: WED })).status).toBe(200);
    expect((await t.repo.everyTask(FAMILY)).map((task) => task.deleted)).toEqual([true, true]);
    expect(t.db.sortKeys(WRITE).filter((sk) => sk.startsWith('OPEN#'))).toEqual([]);
  });

  it('two devices at the same moment: the second finds it done; a repeated request answers the same', async () => {
    const t = await setup();
    const { body } = await t.send('CreateChore', { title: 'A', assignment: { kind: 'open' }, date: WED });
    const input = { occurrenceKey: `${body.result.seriesId}~${WED}~open`, date: WED, today: WED };
    t.db.beforeNextWrite = () => t.send('CompleteTaskOccurrence', input, 'jessica-1', 'jessica');
    const second = await t.send('CompleteTaskOccurrence', input, 'guilherme-1');
    expect(second.body.result).toMatchObject({ alreadyDone: true, occurrence: { completion: { countsFor: 'jessica' } } });
    expect((await t.send('CompleteTaskOccurrence', input, 'guilherme-1')).body).toEqual(second.body);
  });

  it('two members who mark theirs at the same moment: the task leaves the active ones', async () => {
    const t = await setup();
    const { body } = await t.send('CreateChore', { title: 'A', assignment: { kind: 'members', memberIds: ['guilherme', 'jessica'] }, date: WED });
    const mark = (memberId: string) => t.send('CompleteTaskOccurrence', { occurrenceKey: `${body.result.seriesId}~${WED}~${memberId}`, date: WED, today: WED });
    t.db.beforeNextWrite = () => mark('jessica');
    expect((await mark('guilherme')).body.result).toMatchObject({ alreadyDone: false });
    expect(await t.repo.activeTasks(FAMILY)).toEqual([]);
  });

  it('maps a canceled transaction to a repeated request or a concurrent change, and nothing else', async () => {
    const { db, repo } = await setup();
    const commit = () =>
      repo.commit({
        familyId: FAMILY,
        change: { puts: [], unchanged: [], events: [] },
        meta: { correlationId: 'c', traceparent: 't', causationId: 'k', actorType: 'user' },
        idempotency: { scope: 'U', key: 'k', operation: 'X', fingerprint: 'f', status: 200, body: {}, createdAt: '', expiresAt: Number.MAX_SAFE_INTEGER },
      });
    const canceled = (...codes: string[]) => Object.assign(new Error('canceled'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => ({ Code })) });
    db.failNextWrite = canceled('TransactionConflict');
    await expect(commit()).rejects.toBeInstanceOf(ConcurrentUpdateError);
    db.failNextWrite = canceled('None', 'ConditionalCheckFailed');
    await expect(commit()).rejects.toBeInstanceOf(ConcurrentUpdateError);
    db.failNextWrite = canceled('None', 'ValidationError');
    await expect(commit()).rejects.toThrow('canceled');
    await commit();
    await expect(commit()).rejects.toBeInstanceOf(DuplicateRequestError);
  });

  it('finds the reminders that went off in any family, and moves the entry of a plan with it', async () => {
    const t = await setup();
    const plans = new DynamoReminderPlans(t.db, WRITE);
    const commit = async (nextAt: string | null) => {
      const before = await t.repo.get(FAMILY, 'REMINDERS', 'task~T1');
      const work = new Work({ now: new Date(), newId: () => 'E' }, DIRECTORY, SYSTEM, before ? [before] : []);
      work.put({ kind: 'REMINDERS', id: 'task~T1', waiting: [], nextAt });
      await t.repo.commit({ familyId: FAMILY, change: work.change(), meta: systemMeta('R') });
    };
    const due = (at: string) => plans.due(new Date(at));
    await commit(`${WED}T18:00:00Z`);
    expect(await due(`${WED}T17:59:59Z`)).toEqual([]);
    expect(await due(`${WED}T18:00:01Z`)).toEqual([{ familyId: FAMILY, planId: 'task~T1' }]);
    expect(await plans.waiting(FAMILY)).toEqual(['task~T1']);
    await commit(`${WED}T20:00:00Z`);
    expect(await due(`${WED}T18:00:01Z`)).toEqual([]);
    expect(await due(`${WED}T20:00:01Z`)).toHaveLength(1);
    await commit(null);
    expect(await due('2027-12-23T00:00:00Z')).toEqual([]);
    expect(await plans.waiting(FAMILY)).toEqual([]);
  });
});
