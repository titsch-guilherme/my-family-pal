import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector } from '../src/application/projector.ts';
import { entry } from './diary-helpers.ts';
import { FAMILY, MEMBERS } from './helpers.ts';

const setup = () => {
  const views = new MemoryReadModel();
  const source = new MemoryWriteModelSource();
  return { views, source, project: createProjector(source, views) };
};

const event = (type: string, data: object, time = '2026-12-08T12:00:00.000Z', id = 'EVT'): CloudEvent => ({
  specversion: '1.0',
  id,
  source: 'test',
  type,
  time,
  datacontenttype: 'application/json',
  subject: 'x',
  familyid: FAMILY,
  aggregateid: 'x',
  correlationid: 'c',
  actortype: 'user',
  data,
});

describe('projector: a member\'s data mirrors the write table', () => {
  it('copies the day on DiaryEntriesLogged and leaves a tombstone for a removed entry', async () => {
    const { views, source, project } = setup();
    const a = entry({ entryId: 'A' });
    const b = entry({ entryId: 'B' });
    for (const e of [a, b]) source.putRecord({ familyId: FAMILY, kind: 'entry', id: `${e.memberId}#${e.date}#${e.entryId}`, version: 1, data: e });
    const logged = event('mfp.nutrition.DiaryEntriesLogged.v1', { memberId: MEMBERS.marina, date: a.date, meal: 'breakfast', entryIds: ['A', 'B'] });
    expect(await project(logged)).toBe('applied');
    expect(await views.listRecords(FAMILY, 'entry', `${MEMBERS.marina}#`)).toHaveLength(2);
    // Redelivery changes nothing.
    expect(await project(logged)).toBe('skipped');

    source.removeRecord(FAMILY, 'entry', `${MEMBERS.marina}#${a.date}#A`);
    await project(event('mfp.nutrition.DiaryEntryDeleted.v1', { memberId: MEMBERS.marina, date: a.date, entryId: 'A' }));
    expect((await views.listRecords<{ entryId: string }>(FAMILY, 'entry', `${MEMBERS.marina}#`)).map((e) => e.entryId)).toEqual(['B']);
    // A late copy of the removed version does not bring it back.
    await views.putRecordIfNewer({ familyId: FAMILY, kind: 'entry', id: `${MEMBERS.marina}#${a.date}#A`, version: 1, data: a });
    expect(await views.listRecords(FAMILY, 'entry', `${MEMBERS.marina}#`)).toHaveLength(1);
  });

  it('favorites: copies the family record and the ones each member had before it (DEC-1563)', async () => {
    const { views, source, project } = setup();
    const data = { memberId: MEMBERS.marina, itemKind: 'food', itemId: 'F1', favorite: true, at: '2026-12-08T10:00:00.000Z' };
    source.putRecord({ familyId: FAMILY, kind: 'favorite', id: `${MEMBERS.marina}#food#F1`, version: 1, data });
    source.putRecord({ familyId: FAMILY, kind: 'favorite', id: 'family#food#F1', version: 1, data: { ...data, scope: 'family' } });
    const set = event('mfp.nutrition.FavoriteItemSet.v1', { memberId: MEMBERS.marina, itemKind: 'food', itemId: 'F1', favorite: true });
    expect(await project(set)).toBe('applied');
    expect(await views.listRecords(FAMILY, 'favorite', '')).toHaveLength(2);
    expect(await project(set)).toBe('skipped');
  });

  it('targets: a newer version wins and an old copy never regresses it', async () => {
    const { views, source, project } = setup();
    source.putRecord({ familyId: FAMILY, kind: 'targets', id: MEMBERS.marina, version: 2, data: { memberId: MEMBERS.marina, targets: null } });
    await project(event('mfp.nutrition.MacroTargetsDeleted.v1', { memberId: MEMBERS.marina }));
    expect(await views.putRecordIfNewer({ familyId: FAMILY, kind: 'targets', id: MEMBERS.marina, version: 1, data: { targets: { proteinG: 1 } } })).toBe('skipped');
    expect(await views.getRecord(FAMILY, 'targets', MEMBERS.marina)).toEqual({ memberId: MEMBERS.marina, targets: null });
  });

  it('[RF-ALI-MACRO-004] targets: the drafts recalculated with them come along', async () => {
    const { views, source, project } = setup();
    source.putRecord({ familyId: FAMILY, kind: 'targets', id: MEMBERS.marina, version: 2, data: { memberId: MEMBERS.marina, targets: null } });
    source.putRecord({ familyId: FAMILY, kind: 'menu', id: '2026-12-07', version: 2, data: { status: 'draft', coverage: [] } });
    await views.putRecordIfNewer({ familyId: FAMILY, kind: 'menu', id: '2026-12-07', version: 1, data: { status: 'draft', coverage: ['old'] } });
    await project(event('mfp.nutrition.MacroTargetsSet.v1', { memberId: MEMBERS.marina }));
    expect(await views.getRecord(FAMILY, 'menu', '2026-12-07')).toEqual({ status: 'draft', coverage: [] });
  });

  it('ignores events of other services and nutrition events without a member', async () => {
    const { project } = setup();
    expect(await project(event('mfp.health.WorkoutCreated.v1', { workoutId: 'W' }))).toBe('ignored');
    expect(await project(event('mfp.nutrition.MacroTargetsSet.v1', {}))).toBe('ignored');
  });
});

describe('projector: family directory from the identity events (DEC-070 item 5)', () => {
  it('builds the directory and follows role, account and removal', async () => {
    const { views, project } = setup();
    await project(event('mfp.family.MemberJoined.v1', { memberId: 'M1', kind: 'adult', role: 'admin', userId: 'U1' }, '2026-12-01T10:00:00.000Z', 'E1'));
    await project(event('mfp.family.MemberJoined.v1', { memberId: 'M2', kind: 'dependent' }, '2026-12-01T11:00:00.000Z', 'E2'));
    await project(event('mfp.family.AccountLinkedToMember.v1', { memberId: 'M2', userId: 'U2' }, '2026-12-02T10:00:00.000Z', 'E3'));
    await project(event('mfp.family.DependentConvertedToAdult.v1', { memberId: 'M2' }, '2026-12-03T10:00:00.000Z', 'E4'));
    const members = (await views.getDirectory(FAMILY))?.directory.members;
    expect(members).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ memberId: 'M1', kind: 'adult', role: 'admin', userId: 'U1', status: 'active' }),
        expect.objectContaining({ memberId: 'M2', kind: 'adult', role: 'member', userId: 'U2', status: 'active' }),
      ]),
    );
    await project(event('mfp.family.MemberRemoved.v1', { memberId: 'M2' }, '2026-12-04T10:00:00.000Z', 'E5'));
    expect((await views.getDirectory(FAMILY))?.directory.members.find((m) => m.memberId === 'M2')).toMatchObject({ status: 'removed', userId: null });
  });

  it('an old event delivered late does not undo a newer one, and a removal before the join keeps the member out', async () => {
    const { views, project } = setup();
    await project(event('mfp.family.MemberRemoved.v1', { memberId: 'M3', kind: 'adult' }, '2026-12-05T10:00:00.000Z', 'E1'));
    await project(event('mfp.family.MemberJoined.v1', { memberId: 'M3', kind: 'adult', userId: 'U3' }, '2026-12-01T10:00:00.000Z', 'E0'));
    expect((await views.getDirectory(FAMILY))?.directory.members).toEqual([expect.objectContaining({ memberId: 'M3', userId: null, status: 'removed' })]);
    await project(event('mfp.family.FamilyDeleted.v1', {}, '2026-12-06T10:00:00.000Z', 'E9'));
    expect(await views.getDirectory(FAMILY)).toBeUndefined();
  });

  it('a health event that comes before the member joins is kept, and one of a member who left is not (DIV-1261)', async () => {
    const { views, project } = setup();
    const linked = event('mfp.family.AccountLinkedToMember.v1', { memberId: 'M2', userId: 'U2' }, '2026-12-02T10:00:00.000Z', 'E2');
    const profile = (day: string, heightCm: number, id: string) => event('mfp.health.HealthProfileUpdated.v1', { memberId: 'M2', updatedAt: `${day}T10:00:00.000Z`, heightCm }, `${day}T10:00:00.000Z`, id);
    await project(linked);
    expect(await project(profile('2026-12-03', 170, 'E3'))).toBe('applied');
    await project(event('mfp.family.MemberJoined.v1', { memberId: 'M2', kind: 'dependent' }, '2026-12-01T10:00:00.000Z', 'E1'));
    expect(await views.getHealth(FAMILY, 'M2')).toMatchObject({ health: { profile: { heightCm: 170 } } });
    await project(event('mfp.family.MemberLeft.v1', { memberId: 'M2', kind: 'dependent' }, '2026-12-04T10:00:00.000Z', 'E4'));
    expect(await project(profile('2026-12-05', 171, 'E5'))).toBe('ignored');
    expect(await views.getHealth(FAMILY, 'M2')).toBeUndefined();
  });

  it('a deleted family stays deleted: a late event brings back neither a member nor their health data (DIV-2347)', async () => {
    const { views, project } = setup();
    const joined = event('mfp.family.MemberJoined.v1', { memberId: 'M1', kind: 'adult', role: 'admin', userId: 'U1' }, '2026-12-01T10:00:00.000Z', 'E1');
    const profile = event('mfp.health.HealthProfileUpdated.v1', { memberId: 'M1', updatedAt: '2026-12-02T10:00:00.000Z', heightCm: 170 }, '2026-12-02T10:00:00.000Z', 'E2');
    for (const e of [joined, profile]) expect(await project(e)).toBe('applied');
    await project(event('mfp.family.FamilyDeleted.v1', {}, '2026-12-06T10:00:00.000Z', 'E9'));
    for (const late of [joined, profile]) expect(await project(late)).toBe('skipped');
    expect(await views.getDirectory(FAMILY)).toBeUndefined();
    expect(await views.getHealth(FAMILY, 'M1')).toBeUndefined();
  });
});

describe('projector: two deliveries at the same time (ADR-0094)', () => {
  it('a record that another delivery copies between the two reads is not taken for a removed one', async () => {
    const { views, source, project } = setup();
    const logged = event('mfp.nutrition.DiaryEntriesLogged.v1', { memberId: 'M1', date: '2026-12-08' });
    const record = (id: string) => ({ familyId: FAMILY, kind: 'entry' as const, id: `M1#2026-12-08#${id}`, version: 1, data: { entryId: id } });
    source.putRecord(record('A'));
    const listStored = views.listStored.bind(views);
    // The read of the copies is the slow one: meanwhile the next record is stored and copied.
    views.listStored = async (...args) => {
      views.listStored = listStored;
      source.putRecord(record('B'));
      await project(logged);
      return listStored(...args);
    };
    await project(logged);
    await project(logged);
    expect(await views.listRecords(FAMILY, 'entry', 'M1#')).toHaveLength(2);
  });
});

describe('projector: recipes mirror the write table', () => {
  it('copies on RecipeCreated/Updated and removes on RecipeDeleted', async () => {
    const { views, source, project } = setup();
    const data = { recipeId: 'R1', name: 'Feijoada' };
    source.putRecord({ familyId: FAMILY, kind: 'recipe', id: 'R1', version: 1, data });
    expect(await project(event('mfp.nutrition.RecipeCreated.v1', { recipeId: 'R1' }))).toBe('applied');
    expect(await views.getRecord(FAMILY, 'recipe', 'R1')).toEqual(data);
    source.putRecord({ familyId: FAMILY, kind: 'recipe', id: 'R1', version: 2, data: { ...data, name: 'Feijoada leve' } });
    await project(event('mfp.nutrition.RecipeUpdated.v1', { recipeId: 'R1' }));
    expect(await views.getRecord(FAMILY, 'recipe', 'R1')).toMatchObject({ name: 'Feijoada leve' });
    source.removeRecord(FAMILY, 'recipe', 'R1');
    await project(event('mfp.nutrition.RecipeDeleted.v1', { recipeId: 'R1' }));
    expect(await views.getRecord(FAMILY, 'recipe', 'R1')).toBeUndefined();
  });
});

describe('projector: weekly menus mirror the write table', () => {
  it('copies the week on WeeklyMenuGenerated/Updated/Approved', async () => {
    const { views, source, project } = setup();
    const data = { menuId: 'MENU-1', weekStart: '2026-12-07', status: 'draft' };
    source.putRecord({ familyId: FAMILY, kind: 'menu', id: '2026-12-07', version: 1, data });
    expect(await project(event('mfp.nutrition.WeeklyMenuGenerated.v1', { menuId: 'MENU-1', weekStart: '2026-12-07', replaced: false }))).toBe('applied');
    expect(await views.getRecord(FAMILY, 'menu', '2026-12-07')).toEqual(data);
    source.putRecord({ familyId: FAMILY, kind: 'menu', id: '2026-12-07', version: 2, data: { ...data, status: 'approved' } });
    await project(event('mfp.nutrition.WeeklyMenuApproved.v1', { menuId: 'MENU-1', weekStart: '2026-12-07' }));
    expect(await views.getRecord(FAMILY, 'menu', '2026-12-07')).toMatchObject({ status: 'approved' });
    // Redelivery of an older event changes nothing.
    expect(await project(event('mfp.nutrition.WeeklyMenuUpdated.v1', { menuId: 'MENU-1', weekStart: '2026-12-07', changed: [{ date: '2026-12-09', meal: 'lunch' }] }))).not.toBe('applied');
  });
});
