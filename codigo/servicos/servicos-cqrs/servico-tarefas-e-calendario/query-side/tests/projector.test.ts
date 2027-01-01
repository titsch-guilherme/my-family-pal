import { boardOf, loadWindow, type DirectoryMember, type TaskSeries } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { FakeDynamo } from '../../shared/tests/fake-dynamo.ts';
import { createProjectorHandler } from '../src/adapters/inbound/sqs/projector-handler.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { DirectoryConflictError } from '../src/ports/read-model.ts';
import { chore, connection, DIRECTORY, done, event, FAMILY, setup, WED } from './helpers.ts';

const key = 'S1~2026-12-21~guilherme';
const completed = event('mfp.planner.TaskOccurrenceCompleted.v1', { occurrenceKey: key }, { aggregateid: 'S1' });

describe('projector (SQS -> read table)', () => {
  it('copies the mark and its series as they are now; duplicates and late events change nothing', async () => {
    const t = await setup();
    t.source.put(chore('S1', { date: '2026-12-21' }));
    const created = event('mfp.planner.TaskCreated.v1', { seriesId: 'S1' }, { aggregateid: 'S1' });
    expect(await t.container.project(created)).toBe('applied');
    t.source.put(chore('S1', { date: '2026-12-21', version: 2, finished: true }));
    t.source.put(done(key, 'guilherme'));
    await t.container.project(completed);
    await t.container.project(completed);
    await t.container.project(created);
    await t.read.putIfNewer(chore('S1', { version: 1, title: 'velho' }));
    expect(await t.read.get(FAMILY, 'TASK', 'S1')).toMatchObject({ version: 2, finished: true, title: 'S1' });
    expect((await t.board('guilherme')).body.days[0]?.members[0]?.progress).toEqual({ done: 1, total: 1 });
    expect(await t.container.project(event('mfp.health.GoalCreated.v1', {}))).toBe('ignored');
    expect(await t.container.project(event('mfp.planner.SomethingNew.v1', {}))).toBe('ignored');
  });

  it('[RF-TAR-AGENDA-006] a connection that ended leaves the account and its calendars out of the read table', async () => {
    const t = await setup();
    const ended = event('mfp.planner.CalendarAccountDisconnected.v1', { connectionId: 'G1', reason: 'requested' }, { aggregateid: 'G1' });
    t.source.put(connection('G1', [{ name: 'Terapia' }], { provider: 'google', accountLabel: 'outra.conta@example.com', version: 2, deleted: true }));
    await t.container.project(ended);
    expect(await t.read.get(FAMILY, 'CONNECTION', 'G1')).toMatchObject({ deleted: true, accountLabel: null, calendars: [] });
  });

  it('keeps the members from the identity events, in the order they joined', async () => {
    const t = await setup();
    const family = (name: string, data: Record<string, unknown>, time: string) => t.container.project(event(`mfp.family.${name}.v1`, data, { familyid: 'F2', time }));
    await family('MemberJoined', { memberId: 'ana', kind: 'adult', role: 'admin', userId: 'U-ANA' }, '2026-12-01T10:00:00.000Z');
    await family('MemberJoined', { memberId: 'leo', kind: 'dependent' }, '2026-12-01T10:01:00.000Z');
    await family('MemberRoleChanged', { memberId: 'ana', role: 'member' }, '2026-12-03T10:00:00.000Z');
    expect(await family('MemberRoleChanged', { memberId: 'ana', role: 'admin' }, '2026-12-02T09:00:00.000Z')).toBe('ignored');
    await family('AccountLinkedToMember', { memberId: 'leo', userId: 'U-LEO' }, '2026-12-04T10:00:00.000Z');
    const members = async () => (await t.read.getDirectory('F2'))?.directory.members;
    expect(await members()).toMatchObject([
      { memberId: 'ana', role: 'member', userId: 'U-ANA' },
      { memberId: 'leo', kind: 'dependent', userId: 'U-LEO' },
    ]);
    await family('AccountUnlinkedFromMember', { memberId: 'leo' }, '2026-12-05T10:00:00.000Z');
    await family('AccountLinkedToMember', { memberId: 'leo', userId: 'U-LEO' }, '2026-12-05T11:00:00.000Z');
    await family('DependentConvertedToAdult', { memberId: 'leo', userId: 'U-LEO' }, '2026-12-06T10:00:00.000Z');
    await family('MemberLeft', { memberId: 'ana' }, '2026-12-07T10:00:00.000Z');
    expect(await members()).toMatchObject([
      { memberId: 'ana', status: 'removed', userId: null, removedOn: '2026-12-07' },
      { memberId: 'leo', kind: 'adult', role: 'member', userId: 'U-LEO' },
    ]);
    // A removal that arrives before the member keeps the late join from bringing them back.
    await family('MemberRemoved', { memberId: 'bia', kind: 'adult' }, '2026-12-09T10:00:00.000Z');
    await family('MemberJoined', { memberId: 'bia', kind: 'adult', userId: 'U-BIA' }, '2026-12-08T10:00:00.000Z');
    expect((await members())?.[2]).toMatchObject({ memberId: 'bia', status: 'removed', userId: null, removedOn: '2026-12-09' });
    await family('FamilyDeleted', {}, '2026-12-10T10:00:00.000Z');
    expect(await t.read.getDirectory('F2')).toBeUndefined();
  });

  it('gives back to the queue only the messages that failed', async () => {
    const t = await setup();
    const result = await createProjectorHandler(t.container.project)({
      Records: [
        { messageId: 'ok', body: JSON.stringify({ detail: completed }) },
        { messageId: 'bad', body: '{}' },
      ],
    } as never);
    expect(result).toEqual({ batchItemFailures: [{ itemIdentifier: 'bad' }] });
  });
});

describe('DynamoDB read model', () => {
  const TABLE = 'mfp-test-servico-tarefas-e-calendario-read';

  it('moves the copies with the document and never goes back to an older version', async () => {
    const db = new FakeDynamo();
    const read = new DynamoReadModel(db, TABLE);
    const open: TaskSeries = chore('S1', { date: '2026-12-21' });
    await read.putIfNewer(open);
    expect(db.sortKeys(TABLE)).toEqual(['OPEN#S1', 'TASK#S1']);
    await read.putIfNewer({ ...open, version: 2, finished: true });
    await read.putIfNewer(done(key, 'guilherme'));
    await read.putIfNewer(open);
    expect(db.sortKeys(TABLE)).toEqual([`MARK#2026-12-21#${key}`, `SHOWN#${WED}#${key}`, 'TASK#S1']);
    const window = await loadWindow(read, DIRECTORY, { from: WED, to: WED, today: WED });
    expect(boardOf(window, DIRECTORY.members[0] as DirectoryMember)[0]?.members[0]?.occurrences.map((o) => o.state)).toEqual(['done']);
  });

  it('looks again when another run of the projector writes at the same moment', async () => {
    const db = new FakeDynamo();
    const read = new DynamoReadModel(db, TABLE);
    db.beforeNextWrite = () => read.putIfNewer(chore('S1', { version: 1 }));
    await read.putIfNewer(chore('S1', { version: 2 }));
    expect((await read.get(FAMILY, 'TASK', 'S1'))?.version).toBe(2);
    db.beforeNextWrite = () => read.putIfNewer(chore('S1', { version: 4 }));
    await read.putIfNewer(chore('S1', { version: 3 }));
    expect((await read.get(FAMILY, 'TASK', 'S1'))?.version).toBe(4);
  });

  it('keeps the family with an optimistic version', async () => {
    const read = new DynamoReadModel(new FakeDynamo(), TABLE);
    await read.putDirectory(DIRECTORY, undefined);
    expect(await read.getDirectory(FAMILY)).toEqual({ directory: { entity: undefined, ...DIRECTORY }, version: 1 });
    await expect(read.putDirectory(DIRECTORY, undefined)).rejects.toBeInstanceOf(DirectoryConflictError);
    await read.putDirectory(DIRECTORY, 1);
    await expect(read.putDirectory(DIRECTORY, 1)).rejects.toBeInstanceOf(DirectoryConflictError);
    await read.deleteDirectory(FAMILY);
    expect(await read.getDirectory(FAMILY)).toBeUndefined();
  });
});
