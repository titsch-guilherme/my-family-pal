import { GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, NotFound, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { describe, expect, it } from 'vitest';
import { S3Exports, familyRecords } from '../src/data-export/aws.ts';
import { DATA_EXPORT_REQUESTED, EXPORT_SERVICES, aboutMember, createDataExport } from '../src/data-export/index.ts';
import { InMemoryExports } from '../src/local/index.ts';

const EXPORT = '01EXPORT';
const REQUEST = { requestedBy: 'rafa', requestedAt: '2026-12-24T12:00:00.000Z' };
const event = (over: object = {}) => ({ specversion: '1.0', id: '1', source: 's', subject: 'family/f', type: DATA_EXPORT_REQUESTED, time: REQUEST.requestedAt, familyid: 'f', data: { exportId: EXPORT, userId: 'g' }, ...over }) as never;

/** The real client, so that the links are signed, over a bucket kept in memory. */
const bucket = () => {
  const objects = new Map<string, { readonly body: string; readonly metadata: Record<string, string> | undefined }>();
  const client = new S3Client({ region: 'us-east-1', credentials: { accessKeyId: 'a', secretAccessKey: 'b' } });
  client.send = (async (command: unknown) => {
    if (command instanceof PutObjectCommand) {
      objects.set(command.input.Key as string, { body: command.input.Body as string, metadata: command.input.Metadata });
      return {};
    }
    if (command instanceof ListObjectsV2Command) return { Contents: [...objects.keys()].filter((key) => key.startsWith(command.input.Prefix as string)).map((Key) => ({ Key })) };
    if (command instanceof HeadObjectCommand || command instanceof GetObjectCommand) {
      const found = objects.get(command.input.Key as string);
      if (!found) throw new NotFound({ message: 'gone', $metadata: {} });
      return { Metadata: found.metadata, ContentLength: Buffer.byteLength(found.body), Body: { transformToString: async () => found.body } };
    }
    throw new Error('unexpected');
  }) as never;
  return { objects, exports: new S3Exports('exports', client) };
};

describe('[RF-BKO-ACAO-007] copy of the data of a person', () => {
  it('each service writes its own part, also when it keeps nothing, and ignores the other events', async () => {
    const parts = new InMemoryExports();
    const asked: object[] = [];
    const write = createDataExport('health', async (subject) => (asked.push(subject), null), parts);
    expect(await write(event())).toBe('applied');
    expect(await write(event({ familyid: 'none' }))).toBe('applied');
    expect(await write(event({ type: 'mfp.family.UserAccountDeleted.v1' }))).toBe('ignored');
    await expect(write(event({ data: { userId: 'g' } }))).rejects.toThrow('without exportId');
    expect(asked).toEqual([{ userId: 'g', familyId: 'f' }, { userId: 'g', familyId: undefined }]);
    expect(parts.exports.get(EXPORT)).toEqual({ health: null });
  });

  it('keeps who asked, and puts the parts together in one file with a link', async () => {
    const { objects, exports } = bucket();
    await exports.put(EXPORT, 'family', { account: 'Guilherme' }, REQUEST);
    expect(await exports.find(EXPORT)).toEqual({ ...REQUEST, ready: ['family'] });
    for (const service of EXPORT_SERVICES.slice(1)) await exports.put(EXPORT, service, { from: service });
    expect(await exports.find(EXPORT)).toMatchObject({ ready: [...EXPORT_SERVICES] });
    const file = await exports.link(EXPORT);
    const { body } = objects.get(`${EXPORT}/file.json`)!;
    expect(JSON.parse(body)).toEqual({ family: { account: 'Guilherme' }, nutrition: { from: 'nutrition' }, health: { from: 'health' }, planner: { from: 'planner' }, notifications: { from: 'notifications' }, agent: { from: 'agent' } });
    expect(file).toMatchObject({ fileName: `my-family-pal-${EXPORT}.json`, sizeBytes: Buffer.byteLength(body) });
    expect(new URL(file.url).searchParams.get('X-Amz-Expires')).toBe('300');
    expect(await exports.link(EXPORT)).toMatchObject({ sizeBytes: file.sizeBytes });
  });

  it('finds nothing for an export that does not exist, nor for an id that is not one', async () => {
    const { objects, exports } = bucket();
    objects.set('x/parts/family.json', { body: '1', metadata: { 'requested-by': 'rafa', 'requested-at': 'now' } });
    expect(await exports.find('01OTHER')).toBeUndefined();
    expect(await exports.find('x')).toBeUndefined();
    expect(await exports.find('../01OTHER')).toBeUndefined();
  });

  it('leaves out what a record says about the other members', () => {
    const others = new Set(['m2', 'm3']);
    expect(aboutMember({ memberId: 'm1', weight: 80 }, 'm1', others)).toEqual({ memberId: 'm1', weight: 80 });
    expect(aboutMember({ memberId: 'm2', createdBy: 'm1' }, 'm1', others)).toBeUndefined();
    expect(aboutMember({ name: 'Bolo', createdBy: 'm2' }, 'm1', others)).toBeUndefined();
    expect(
      aboutMember({ createdBy: 'm2', days: [{ servings: [{ memberId: 'm1', n: 2 }, { memberId: 'm2', n: 1 }] }], targets: { m1: 1, m3: 3 }, warnings: ['coverage:m2:x', 'no-targets'] }, 'm1', others),
    ).toEqual({ createdBy: 'm2', days: [{ servings: [{ memberId: 'm1', n: 2 }] }], targets: { m1: 1 }, warnings: ['no-targets'] });
    expect(aboutMember({ assignment: ['m1', 'm2'], exceptions: { '2026-12-24~m1': { stars: 2 }, '2026-12-24~m2': { title: 'Outra' } } }, 'm1', others)).toEqual({ assignment: ['m1'], exceptions: { '2026-12-24~m1': { stars: 2 } } });
  });

  it('collects, page by page, what a service keeps about the member of the account', async () => {
    const pages = [
      [{ PK: 'FAMILY#f', SK: 'EVENT#1', memberId: 'm1' }, { PK: 'FAMILY#f', SK: 'GOAL#1', id: '1', memberId: 'm1' }, { PK: 'FAMILY#f', SK: 'GOAL#2', id: '2', memberId: 'm2' }],
      [{ PK: 'FAMILY#f', SK: 'ENTRY#m1#1', version: 3, data: { memberId: 'm1', food: 'Pão' } }, { PK: 'FAMILY#f', SK: 'GUARD#1', data: { by: 'm1' } }],
    ];
    const members = [{ memberId: 'm1', userId: 'g' }, { memberId: 'm2', userId: null }];
    const client = {
      async send(command: unknown) {
        if (command instanceof GetCommand) return { Item: command.input.TableName === 'read' ? { members } : undefined };
        const { ExclusiveStartKey: start } = (command as QueryCommand).input;
        return start ? { Items: pages[1] } : { Items: pages[0], LastEvaluatedKey: { PK: 'FAMILY#f' } };
      },
    };
    const collect = familyRecords({ recordTable: 'write', directoryTable: 'read', ignore: ['GUARD'] }, client);
    expect(await collect({ userId: 'g', familyId: 'f' })).toEqual({ goal: [{ id: '1', memberId: 'm1' }], entry: [{ memberId: 'm1', food: 'Pão' }] });
    const only = { ENTRY: () => undefined, GOAL: (record: object, memberId: string) => ({ ...record, seenBy: memberId }) };
    expect(await familyRecords({ recordTable: 'write', directoryTable: 'read', ignore: ['GUARD'], only }, client)({ userId: 'g', familyId: 'f' })).toEqual({ goal: [{ id: '1', memberId: 'm1', seenBy: 'm1' }] });
    expect(await collect({ userId: 'g', familyId: undefined })).toBeNull();
    await expect(collect({ userId: 'new', familyId: 'f' })).rejects.toThrow('does not know the account');
  });

  it('finds the member also where the service keeps the directory under `directory`, as nutrition does', async () => {
    const directory = { familyId: 'f', members: [{ memberId: 'm1', userId: 'g' }, { memberId: 'm2', userId: null }] };
    const client = {
      send: async (command: unknown) =>
        command instanceof GetCommand ? { Item: { entity: 'Directory', directory, directoryVersion: 2 } } : { Items: [{ PK: 'FAMILY#f', SK: 'TARGETS#m1', data: { memberId: 'm1' } }, { PK: 'FAMILY#f', SK: 'TARGETS#m2', data: { memberId: 'm2' } }] },
    };
    expect(await familyRecords({ recordTable: 'write', directoryTable: 'read', ignore: [] }, client)({ userId: 'g', familyId: 'f' })).toEqual({ targets: [{ memberId: 'm1' }] });
  });
});
