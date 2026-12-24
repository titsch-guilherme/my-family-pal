import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector } from '../src/application/projector.ts';
import { FAMILY, MEMBERS, PEOPLE, makeHarness } from './helpers.ts';
import { WEEK, exampleMenu, seedMenu } from './menu-helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;
const PROTEIN = `coverage:${MEMBERS.marina}:2026-12-10:protein:70`;
const warningsOf = async (h: Harness, who: (typeof PEOPLE)[keyof typeof PEOPLE]) => (await h.get<{ menu: { warnings: string[] } }>(who, 'GetWeeklyMenu', { weekStart: WEEK })).body.menu.warnings;
const dismissal = (over: object = {}) => ({
  familyId: FAMILY,
  kind: 'menuwarnings' as const,
  id: `${MEMBERS.guilherme}#${WEEK}`,
  version: 1,
  data: { memberId: MEMBERS.guilherme, weekStart: WEEK, menuId: 'MENU-1', menuVersion: 1, warnings: [PROTEIN], ...over },
});

describe('RF-ALI-CARDAPIO-009 Avisos quando não é possível atender as metas', () => {
  it('[RF-ALI-CARDAPIO-009] C05 Dispensar um aviso', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    expect(await warningsOf(h, PEOPLE.guilherme)).toEqual(['repeated-recipes', PROTEIN]);
    await h.views.putRecordIfNewer(dismissal());
    expect(await warningsOf(h, PEOPLE.guilherme)).toEqual(['repeated-recipes']);
    // Marina keeps seeing it.
    expect(await warningsOf(h, PEOPLE.marina)).toEqual(['repeated-recipes', PROTEIN]);
  });

  it('[RF-ALI-CARDAPIO-009] C06 O aviso dispensado volta quando o cardápio muda', async () => {
    const h = await makeHarness();
    await seedMenu(h.views);
    await h.views.putRecordIfNewer(dismissal());
    // A meal adjusted: same menu, next version.
    await seedMenu(h.views, exampleMenu({ version: 2 }), 2);
    expect(await warningsOf(h, PEOPLE.guilherme)).toContain(PROTEIN);
    // Generated again: another menu.
    await h.views.putRecordIfNewer({ ...dismissal({ menuVersion: 3 }), version: 2 });
    await seedMenu(h.views, exampleMenu({ menuId: 'MENU-2', version: 3 }), 3);
    expect(await warningsOf(h, PEOPLE.guilherme)).toContain(PROTEIN);
  });

  it('[RF-ALI-CARDAPIO-009] C05 o projetor copia a dispensa', async () => {
    const views = new MemoryReadModel();
    const source = new MemoryWriteModelSource();
    source.putRecord(dismissal());
    const event: CloudEvent = {
      specversion: '1.0', id: 'EVT', source: 'test', type: 'mfp.nutrition.MenuWarningsDismissed.v1', time: '2026-12-08T12:00:00.000Z',
      datacontenttype: 'application/json', subject: 'x', familyid: FAMILY, aggregateid: 'x', correlationid: 'c', actortype: 'user', data: { memberId: MEMBERS.guilherme, weekStart: WEEK },
    };
    expect(await createProjector(source, views)(event)).toBe('applied');
    expect(await views.getRecord(FAMILY, 'menuwarnings', `${MEMBERS.guilherme}#${WEEK}`)).toMatchObject({ warnings: [PROTEIN] });
  });
});
