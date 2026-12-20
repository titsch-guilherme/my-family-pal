import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector } from '../src/application/projector.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { seedMenu } from './menu-helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

type Views = MemoryReadModel;
const guide = async (h: Awaited<ReturnType<typeof makeHarness>>, who: (typeof PEOPLE)[keyof typeof PEOPLE] = PEOPLE.guilherme) =>
  (await h.get<Record<string, any>>(who, 'GetMenuSetupGuide', {})).body;
const setTargets = (views: Views, memberId: string) =>
  views.putRecordIfNewer({ familyId: FAMILY, kind: 'targets', id: memberId, version: 1, data: { memberId, targets: { kcal: 2200 }, changedBy: memberId, changedAt: '2026-12-01T10:00:00.000Z' } });
const breakfast = () => recipe({ meals: ['breakfast'] });
const snack = () => recipe({ meals: ['afternoon_snack'] });
const lunch = () => recipe({ meals: ['lunch', 'dinner'] });

describe('RF-ALI-CARDAPIO-013 Guia de primeiro uso do cardápio', () => {
  it('[RF-ALI-CARDAPIO-013] C01 Família sem cardápio vê o guia', async () => {
    const h = await makeHarness();
    await setTargets(h.views, MEMBERS.guilherme);
    await seedRecipes(h.views, breakfast(), lunch(), lunch(), lunch());
    expect(await guide(h)).toEqual({
      visible: true,
      completedSteps: 1,
      steps: [
        // The action opens Marina's target, the first adult without one (C02).
        { step: 'targets', done: false, count: 1, required: 2, memberId: MEMBERS.marina },
        { step: 'breakfast', done: false, count: 1, required: 2, memberId: null },
        { step: 'lunch_dinner', done: true, count: 3, required: 3, memberId: null },
        { step: 'snack', done: false, count: 0, required: 2, memberId: null },
      ],
    });
    // The guide is for adults.
    expect((await guide(h, PEOPLE.lia)).visible).toBe(false);
  });

  it('[RF-ALI-CARDAPIO-013] C03 Passo feito fica marcado', async () => {
    const h = await makeHarness();
    await seedRecipes(h.views, snack(), recipe({ meals: ['afternoon_snack', 'breakfast'] }));
    // A recipe counts in each meal it applies to; one without ingredients is not eligible (RN-ALI-RECEITA-007).
    await seedRecipes(h.views, recipe({ meals: ['afternoon_snack'], ingredients: [] }));
    const body = await guide(h);
    expect(body.steps.find((s: any) => s.step === 'snack')).toEqual({ step: 'snack', done: true, count: 2, required: 2, memberId: null });
    expect(body.steps.find((s: any) => s.step === 'breakfast')).toMatchObject({ done: false, count: 1 });
    expect(body.completedSteps).toBe(1);
  });

  it('[RF-ALI-CARDAPIO-013] C05 O guia some com o primeiro cardápio', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    expect((await guide(h)).visible).toBe(false);
    // A removed menu still counts: the family already had a menu.
    const other = await makeHarness();
    await seedMenu(other.views);
    await other.views.removeRecord(FAMILY, 'menu', '2026-12-07', 2);
    expect((await guide(other)).visible).toBe(false);
  });

  it('[RF-ALI-CARDAPIO-013] C06 Dispensar o guia', async () => {
    const h = await makeHarness();
    await h.views.putRecordIfNewer({ familyId: FAMILY, kind: 'guide', id: `${MEMBERS.guilherme}#menu`, version: 1, data: { memberId: MEMBERS.guilherme, guide: 'menu' } });
    expect((await guide(h)).visible).toBe(false);
    expect((await guide(h, PEOPLE.marina)).visible).toBe(true);
  });

  it('[RF-ALI-CARDAPIO-013] C06 o projetor copia o guia dispensado', async () => {
    const views = new MemoryReadModel();
    const source = new MemoryWriteModelSource();
    const project = createProjector(source, views);
    source.putRecord({ familyId: FAMILY, kind: 'guide', id: `${MEMBERS.marina}#menu`, version: 1, data: { memberId: MEMBERS.marina, guide: 'menu' } });
    const event: CloudEvent = {
      specversion: '1.0', id: 'EVT', source: 'test', type: 'mfp.nutrition.MenuSetupGuideDismissed.v1', time: '2026-12-08T12:00:00.000Z',
      datacontenttype: 'application/json', subject: 'x', familyid: FAMILY, aggregateid: 'x', correlationid: 'c', actortype: 'user', data: { memberId: MEMBERS.marina },
    };
    expect(await project(event)).toBe('applied');
    expect(await views.getRecord(FAMILY, 'guide', `${MEMBERS.marina}#menu`)).toMatchObject({ guide: 'menu' });
  });
});
