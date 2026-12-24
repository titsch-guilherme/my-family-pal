import { describe, expect, it } from 'vitest';
import type { CloudEvent } from '@mfp/contracts';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector } from '../src/application/projector.ts';
import { FAMILY, PEOPLE, makeHarness } from './helpers.ts';

type Harness = Awaited<ReturnType<typeof makeHarness>>;
interface List {
  readonly ready: boolean;
  readonly toBuy: ReadonlyArray<Record<string, unknown>>;
  readonly checked: ReadonlyArray<Record<string, unknown>>;
}

const THIS_WEEK = '2026-12-07';
const LAST_WEEK = '2026-11-30';
const written = (itemId: string, text: string, over: object = {}) => ({ itemId, kind: 'written', text, ...over });
const onion = (weeks: Record<string, number>, over: object = {}) => ({
  itemId: 'I-CEBOLA', kind: 'menu', foodId: 'F-CEBOLA', name: 'Cebola', unit: 'g', measure: { measureId: 'M-GRANDE', measureName: 'grande', baseAmount: 150 }, weeks, loose: 0, ...over,
});
const record = (data: object, version = 1) => ({ familyId: FAMILY, kind: 'shopping' as const, id: 'list', version, data: { toBuy: [], checked: [], weeks: {}, ...data } });
const listOf = async (h: Harness, who: (typeof PEOPLE)[keyof typeof PEOPLE] = PEOPLE.guilherme) => (await h.get<List>(who, 'GetShoppingList', {})).body;

describe('RF-ALI-COMPRAS-001 Ver a lista de compras da família', () => {
  it('[RF-ALI-COMPRAS-001] C02 A mesma lista para todos', async () => {
    const h = await makeHarness();
    await h.views.putRecordIfNewer(record({ toBuy: [written('I1', 'Papel-toalha')] }));
    for (const who of [PEOPLE.guilherme, PEOPLE.marina]) expect(await listOf(h, who)).toEqual({ ready: true, toBuy: [{ itemId: 'I1', kind: 'written', text: 'Papel-toalha' }], checked: [] });
  });

  it('[RF-ALI-COMPRAS-001] C04 Dependente com conta usa a lista', async () => {
    const h = await makeHarness();
    await h.views.putRecordIfNewer(record({ toBuy: [written('I1', 'Maçã')] }));
    expect((await listOf(h, PEOPLE.lia)).toBuy).toHaveLength(1);
  });

  it('[RF-ALI-COMPRAS-001] C06 Quem não é da família', async () => {
    const h = await makeHarness();
    await h.views.putRecordIfNewer(record({ toBuy: [written('I1', 'Leite')] }));
    expect((await h.get(PEOPLE.outsider, 'GetShoppingList', {})).status).toBe(403);
  });

  it('[RN-ALI-COMPRAS-001] sem lista ainda, avisa que falta prepará-la', async () => {
    expect(await listOf(await makeHarness())).toEqual({ ready: false, toBuy: [], checked: [] });
  });

  it('[RN-ALI-COMPRAS-006] o item do cardápio leva a quantidade e a medida própria', async () => {
    const h = await makeHarness();
    await h.views.putRecordIfNewer(record({ toBuy: [onion({ [THIS_WEEK]: 262.5 })] }));
    const { toBuy } = await listOf(h);
    expect(toBuy).toEqual([
      { itemId: 'I-CEBOLA', kind: 'menu', food: { foodId: 'F-CEBOLA', name: 'Cebola' }, amount: { value: 262.5, unit: 'g', measure: { quantity: 1.75, measureId: 'M-GRANDE', measureName: 'grande' } } },
    ]);
  });
});

describe('RF-ALI-COMPRAS-003 Manter a lista em dia quando o cardápio muda', () => {
  it('[RF-ALI-COMPRAS-003] C06 A semana termina', async () => {
    // "Today" is 8 December: the week of 30 November is over, also when nobody changed the list since.
    const h = await makeHarness();
    await h.views.putRecordIfNewer(record({ toBuy: [onion({ [LAST_WEEK]: 300 }), written('I1', 'Papel-toalha')] }));
    expect((await listOf(h)).toBuy.map((i) => i.itemId)).toEqual(['I1']);
    await h.views.putRecordIfNewer(record({ toBuy: [onion({ [LAST_WEEK]: 300, [THIS_WEEK]: 150 })] }, 2));
    expect((await listOf(h)).toBuy[0]).toMatchObject({ amount: { value: 150 } });
  });
});

describe('RF-ALI-COMPRAS-007 Limpar os comprados', () => {
  it('[RF-ALI-COMPRAS-007] C03 Comprado antigo some sozinho', async () => {
    const h = await makeHarness();
    const old = written('I1', 'Café', { checkedAt: '2026-11-08T11:00:00.000Z' });
    const recent = onion({ [LAST_WEEK]: 300 }, { checkedAt: '2026-12-01T12:00:00.000Z' });
    await h.views.putRecordIfNewer(record({ checked: [recent, old] }));
    const { checked } = await listOf(h);
    // What was bought keeps its amount after the week ends.
    expect(checked).toMatchObject([{ itemId: 'I-CEBOLA', checkedAt: '2026-12-01T12:00:00.000Z', amount: { value: 300 } }]);
  });
});

describe('Projeção da lista de compras', () => {
  it('[RN-ALI-COMPRAS-007] copia a lista quando ela muda e quando um cardápio é aprovado ou ajustado', async () => {
    const views = new MemoryReadModel();
    const source = new MemoryWriteModelSource();
    const project = createProjector(source, views);
    const event = (name: string, data: object): CloudEvent => ({
      specversion: '1.0', id: `E-${name}`, source: 'mfp/servico-alimentacao', type: `mfp.nutrition.${name}.v1`, time: '2026-12-08T12:00:00.000Z',
      datacontenttype: 'application/json', subject: 'shopping/list', familyid: FAMILY, aggregateid: 'list', correlationid: 'c', actortype: 'user', data,
    });
    let version = 0;
    for (const [name, data] of [['ShoppingListUpdated', { change: 'added' }], ['WeeklyMenuApproved', { weekStart: THIS_WEEK }], ['WeeklyMenuUpdated', { weekStart: THIS_WEEK }]] as const) {
      version += 1;
      source.putRecord(record({}, version));
      await project(event(name, data));
      expect(await views.progressOf(FAMILY, 'shopping', 'list'), name).toEqual({ version });
    }
  });
});
