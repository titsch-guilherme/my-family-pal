import type { TaskTemplate } from '@mfp/servico-tarefas-e-calendario-shared';
import { describe, expect, it } from 'vitest';
import { MAX_TEMPLATES } from '../src/domain/templates.ts';
import { daily, FAMILY, members, setup, WED, weekly } from './helpers.ts';

type Saved = { seriesId: string; templateId?: string };
type Setup = Awaited<ReturnType<typeof setup>>;

const box = ({ repo }: Setup): Promise<TaskTemplate[]> => repo.templates(FAMILY);
const titles = async (t: Setup) => (await box(t)).map((x) => x.title);
const save = (t: Setup, template: object, body: object = {}) => t.send<{ templateId: string }>('jessica', 'SaveTaskTemplate', { template, ...body });
const fill = async (t: Setup, n = MAX_TEMPLATES) => {
  for (let i = 1; i <= n; i += 1) await save(t, { type: 'chore', title: `Modelo ${i}` });
};
const mala = { type: 'chore', title: 'Preparar a mala da escola' };

describe('RF-TAR-MODELO-001 Guardar uma tarefa na caixa de tarefas', () => {
  it('[RF-TAR-MODELO-001] C01 creating a task with it on also leaves a template, without the date, the end and the members', async () => {
    const t = await setup();
    const { body } = await t.send<Saved>('jessica', 'CreateChore', {
      title: 'Preparar a mala da escola',
      icon: 'shopping',
      description: 'Lanche e agenda',
      assignment: members('theo'),
      date: WED,
      time: '2026-12-23T23:00:00.000Z',
      recurrence: { ...weekly('MO', 'WE'), until: '2027-06-30', timeZone: 'America/Sao_Paulo' },
      saveAsTemplate: true,
    });
    const { seriesId, templateId } = body.result;
    const [template] = await box(t);
    expect(template).toMatchObject({ id: templateId, type: 'chore', title: 'Preparar a mala da escola', icon: 'shopping', description: 'Lanche e agenda', recurrence: weekly('MO', 'WE'), dayParts: [], localTime: '20:00' });
    for (const date of ['until', 'timeZone', 'theo', WED]) expect(JSON.stringify({ ...template, createdAt: '', updatedAt: '' })).not.toContain(date);
    expect(body.versions).toEqual([{ aggregateId: `task/${seriesId}`, version: 1 }, { aggregateId: `template/${templateId}`, version: 1 }]);
    expect(t.events('TaskTemplateSaved').map((e) => e.data)).toEqual([{ templateId }]);
    expect((await t.day()).of('theo')).toHaveLength(1);
  });

  it('[RF-TAR-MODELO-001] C01 a routine keeps its parts of the day; without it on, nothing goes to the box', async () => {
    const t = await setup();
    await t.routine('jessica', { title: 'Ração', dayParts: ['morning', 'evening'], saveAsTemplate: true });
    await t.routine('jessica', { title: 'Café' });
    expect(await box(t)).toMatchObject([{ type: 'routine', title: 'Ração', recurrence: daily, dayParts: ['morning', 'evening'], localTime: null }]);
  });

  it('[RF-TAR-MODELO-001] with the box full the task is created, and the answer has no template', async () => {
    const t = await setup();
    await fill(t);
    const { status, body } = await t.send<Saved>('jessica', 'CreateChore', { ...mala, type: undefined, assignment: members('jessica'), date: WED, saveAsTemplate: true });
    expect(status).toBe(200);
    expect(body.result).toEqual({ seriesId: expect.any(String) });
    expect(await box(t)).toHaveLength(MAX_TEMPLATES);
  });

  it('[RF-TAR-MODELO-001] C02 the same title and type asks first: replace it, or keep another', async () => {
    const t = await setup();
    const first = (await save(t, mala)).body.result.templateId;
    expect((await save(t, { ...mala, title: 'preparar a MALA da escola' })).body).toMatchObject({ status: 409, code: 'template-exists' });
    // Another type is another thing.
    expect((await save(t, { ...mala, type: 'routine' })).status).toBe(200);

    const replaced = await save(t, { ...mala, icon: 'book', localTime: '20:00' }, { replaceTemplateId: first });
    expect(replaced.body.result.templateId).toBe(first);
    expect(await t.repo.get(FAMILY, 'TEMPLATE', first)).toMatchObject({ version: 2, icon: 'book', localTime: '20:00' });
    expect((await save(t, mala, { allowDuplicate: true })).body.result.templateId).not.toBe(first);
    expect(await box(t)).toHaveLength(3);
  });

  it('[RF-TAR-MODELO-001] a template has no end of the repetition, new or changed (TAR-P-26)', async () => {
    const t = await setup();
    const recurrence = { ...weekly('MO'), until: '2027-06-30' };
    expect((await save(t, { ...mala, recurrence })).body).toMatchObject({ status: 400, errors: [{ pointer: '/recurrence/until' }] });
    const templateId = (await save(t, mala)).body.result.templateId;
    expect((await t.send('jessica', 'UpdateTaskTemplate', { templateId, changes: { recurrence }, expectedVersion: 1 })).status).toBe(400);
    expect(await box(t)).toMatchObject([{ recurrence: null, version: 1 }]);
    // One from before the rule can still be changed.
    t.repo.docs.set(`${FAMILY}|TEMPLATE|${templateId}`, { ...(await t.repo.get(FAMILY, 'TEMPLATE', templateId))!, recurrence } as never);
    expect((await t.send('jessica', 'UpdateTaskTemplate', { templateId, changes: { title: 'Mala' }, expectedVersion: 1 })).status).toBe(200);
    expect(await box(t)).toMatchObject([{ title: 'Mala', recurrence: weekly('MO') }]);
    expect((await box(t))[0]?.recurrence).not.toHaveProperty('until');
  });

  it('[RF-TAR-MODELO-001] from a task that exists; one that is gone is refused', async () => {
    const t = await setup();
    const seriesId = await t.chore('guilherme', { title: 'Trocar o filtro', date: WED, recurrence: { mode: 'afterCompletion', delay: { unit: 'month', interval: 3 } } });
    expect((await t.send('jessica', 'SaveTaskTemplate', { seriesId })).status).toBe(200);
    expect(await box(t)).toMatchObject([{ title: 'Trocar o filtro', recurrence: { mode: 'afterCompletion', delay: { unit: 'month', interval: 3 } } }]);
    await t.remove('guilherme', seriesId, 'all');
    expect((await t.send('jessica', 'SaveTaskTemplate', { seriesId })).body).toMatchObject({ status: 404, code: 'task-not-found' });
  });

  it('refuses what a type does not have, and the one over the limit', async () => {
    const t = await setup();
    const bad = [
      { type: 'routine', title: 'R', localTime: '08:00' },
      { type: 'routine', title: 'R', recurrence: { mode: 'scheduled', frequency: 'monthly', interval: 1, monthDay: 5 } },
      { type: 'routine', title: 'R', recurrence: { mode: 'afterCompletion', delay: null } },
      { type: 'chore', title: 'C', dayParts: ['morning'] },
    ];
    for (const template of bad) expect((await save(t, template)).status, JSON.stringify(template)).toBe(400);
    await fill(t);
    expect((await save(t, mala)).body).toMatchObject({ status: 422, code: 'too-many-templates' });
    const [first] = await box(t);
    expect((await save(t, mala, { replaceTemplateId: first?.id })).status).toBe(200);
  });
});

describe('RF-TAR-MODELO-003 Mudar e excluir modelos', () => {
  const withTask = async () => {
    const t = await setup();
    const { templateId } = (await t.send<Saved>('jessica', 'CreateChore', { title: 'Faxina', icon: 'cleaning', description: 'Sala', assignment: members('jessica'), date: WED, saveAsTemplate: true })).body.result;
    const update = (changes: object, expectedVersion = 1) => t.send('jessica', 'UpdateTaskTemplate', { templateId, changes, expectedVersion });
    return { t, templateId: templateId as string, update };
  };

  it('[RF-TAR-MODELO-003] C01 changing the template does not change the task', async () => {
    const { t, templateId, update } = await withTask();
    const { body } = await update({ icon: 'home', description: null });
    expect(body).toMatchObject({ aggregateId: templateId, versions: [{ aggregateId: `template/${templateId}`, version: 2 }] });
    expect(await box(t)).toMatchObject([{ title: 'Faxina', icon: 'home', description: null, createdBy: 'jessica' }]);
    expect((await t.day()).of('jessica')).toMatchObject([{ title: 'Faxina', icon: 'cleaning' }]);
  });

  it('[RF-TAR-MODELO-003] an old version and another type are refused', async () => {
    const { update } = await withTask();
    await update({ title: 'Faxina de verão' });
    expect((await update({ title: 'Outra' })).body).toMatchObject({ status: 409, code: 'version-conflict' });
    expect((await update({ type: 'routine' }, 2)).status).toBe(400);
  });

  it('[RF-TAR-MODELO-003] C02 a deleted template leaves the box and its tasks stay', async () => {
    const { t, templateId, update } = await withTask();
    const remove = () => t.send('guilherme', 'DeleteTaskTemplate', { templateId });
    expect((await remove()).status).toBe(200);
    expect(await titles(t)).toEqual([]);
    // Nothing the family wrote stays behind.
    expect(await t.repo.get(FAMILY, 'TEMPLATE', templateId)).toMatchObject({ deleted: true, title: '', description: null });
    expect((await t.day()).list('jessica')).toEqual(['Faxina: todo']);
    expect(t.events('TaskTemplateDeleted').map((e) => e.data)).toEqual([{ templateId }]);
    for (const again of [await remove(), await update({ title: 'X' }, 2), await save(t, mala, { replaceTemplateId: templateId })]) expect(again.body).toMatchObject({ status: 404, code: 'template-not-found' });
  });

  it('[RF-TAR-MODELO-003] C03 a template of every month keeps its week, and a task made from it on any day follows it', async () => {
    const t = await setup();
    const recurrence = { mode: 'scheduled', frequency: 'monthly', interval: 1, week: 'last', weekday: 'TU' };
    await save(t, { type: 'chore', title: 'Limpar a geladeira', recurrence });
    const [template] = await box(t);
    expect(template?.recurrence).toEqual(recurrence);
    // Made on a Wednesday, before the last Tuesday of the month.
    await t.chore('jessica', { title: 'Limpar a geladeira', assignment: members('jessica'), date: WED, recurrence: template?.recurrence });
    const has = async (date: string) => (await t.day(date)).of('jessica').length;
    expect([await has(WED), await has('2026-12-29'), await has('2027-01-26')]).toEqual([0, 1, 1]);
  });

  it('[RF-TAR-MODELO-003] a dependent does not touch the box', async () => {
    const { t, templateId } = await withTask();
    const tries = [
      t.send('theo', 'SaveTaskTemplate', { template: mala }),
      t.send('theo', 'UpdateTaskTemplate', { templateId, changes: { title: 'X' }, expectedVersion: 1 }),
      t.send('theo', 'DeleteTaskTemplate', { templateId }),
    ];
    for (const reply of await Promise.all(tries)) expect(reply.body).toMatchObject({ status: 403, code: 'adult-required' });
  });
});
