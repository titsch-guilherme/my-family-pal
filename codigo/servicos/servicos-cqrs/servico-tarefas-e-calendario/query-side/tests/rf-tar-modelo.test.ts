import { describe, expect, it } from 'vitest';
import { FakeDynamo } from '../../shared/tests/fake-dynamo.ts';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { chore, event, FAMILY, setup, template } from './helpers.ts';

describe('RF-TAR-MODELO-002 Criar uma tarefa a partir da caixa', () => {
  it('[RF-TAR-MODELO-002] C01 the templates, the newest first, with what fills in the form', async () => {
    const t = await setup(
      template('T1', { createdAt: '2026-12-03T10:00:00.000Z', title: 'preparar a mala', icon: 'shopping', localTime: '20:00', recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['SU', 'MO'] } }),
      template('T2', { createdAt: '2026-12-01T10:00:00.000Z', title: 'Água das plantas' }),
      template('T3', { createdAt: '2026-12-05T10:00:00.000Z', title: 'Escovar os dentes', type: 'routine', dayParts: ['morning', 'evening'] }),
      template('T4', { deleted: true, title: '' }),
      chore('S1'),
    );
    const { body } = await t.templates('jessica');
    expect(body.templates.map((x) => x.title)).toEqual(['Escovar os dentes', 'preparar a mala', 'Água das plantas']);
    expect(body.templates[1]).toEqual({ templateId: 'T1', type: 'chore', title: 'preparar a mala', icon: 'shopping', description: null, localTime: '20:00', recurrence: { mode: 'scheduled', frequency: 'weekly', interval: 1, weekdays: ['SU', 'MO'] }, dayParts: [], version: 1 });
  });

  it('[RF-TAR-MODELO-002] C02 an empty box', async () => {
    expect((await (await setup()).templates('guilherme')).body).toEqual({ templates: [] });
  });

  it('only the adults of the family see it', async () => {
    const t = await setup(template('T1'));
    expect((await t.templates('theo')).body).toMatchObject({ status: 403, code: 'adult-required' });
    expect((await t.templates('outsider')).status).toBe(403);
  });

  it('follows the saved and deleted events, and waits for the version the client wrote', async () => {
    const t = await setup();
    const saved = event('mfp.planner.TaskTemplateSaved.v1', { templateId: 'T1' }, { aggregateid: 'T1' });
    expect((await t.templates('jessica', { versions: 'template/T1:1' })).body).toMatchObject({ status: 409, code: 'projection-behind' });
    t.source.put(template('T1'));
    expect(await t.container.project(saved)).toBe('applied');
    expect((await t.templates('jessica', { versions: 'template/T1:1' })).body.templates).toHaveLength(1);
    t.source.put(template('T1', { version: 2, deleted: true, title: '' }));
    await t.container.project(event('mfp.planner.TaskTemplateDeleted.v1', { templateId: 'T1' }, { aggregateid: 'T1' }));
    await t.container.project(saved);
    expect((await t.templates('jessica', { versions: 'template/T1:2' })).body.templates).toEqual([]);
  });

  it('reads the box of the table with one range, apart from the tasks', async () => {
    const db = new FakeDynamo();
    const read = new DynamoReadModel(db, 'read');
    for (const doc of [template('T1'), template('T2', { deleted: true }), chore('S1')]) await read.putIfNewer(doc);
    expect(db.sortKeys('read')).toEqual(['OPEN#S1', 'TASK#S1', 'TEMPLATE#T1', 'TEMPLATE#T2']);
    expect((await read.templates(FAMILY)).map((x) => x.id)).toEqual(['T1']);
  });
});
