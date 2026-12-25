import { describe, expect, it } from 'vitest';
import { createItem, reviseItem, type BaseItem, type BaseItemChanges, type HistoryEntry } from '../src/domain/base-catalog.ts';
import { previewUndo, type PreviewedLine } from '../src/domain/catalog-batch.ts';

const nextId = () => 'm1';
const food = { name: 'Plain yogurt', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 61, proteinG: 3.5, carbsG: 4.7, fatG: 3.3 } } as const;
const yogurt: BaseItem = { ...createItem(food, 'team', true, nextId).item, names: { 'pt-BR': 'Iogurte natural' }, translation: 'machine' };
const applied: PreviewedLine = { line: 1, op: 'update', baseFoodId: yogurt.foodId, barcode: null, name: yogurt.name, result: 'valid', errors: [], changes: [] };

const correct = (changes: BaseItemChanges) => {
  const { item, change, changes: fields } = reviseItem(yogurt, changes, false, nextId)!;
  const entry: HistoryEntry = {
    foodId: item.foodId, version: 2, at: '2026-12-24T12:00:00.000Z', change, changes: fields, previous: yogurt,
    operatorId: 'o1', operatorName: 'Caio', channel: 'web', reason: 'Rótulo novo', batchId: 'L-0001',
  };
  return { item, entry };
};

describe('RF-BKO-CATBASE-007: desfazer um lote, por item', () => {
  it('C01: volta tudo o que a correção mudou, com o nome em pt-BR que ela tinha tirado', () => {
    const { item, entry } = correct({ name: 'Whole yogurt' });
    expect(item.names).toBeUndefined();
    expect(previewUndo(applied, entry, { item, version: 2 })).toMatchObject({ result: 'valid', op: 'update', plan: { revision: { item: yogurt }, over: { version: 2 } } });
  });

  it('C01: um item que o lote criou é desativado, e não apagado', () => {
    const { item, entry } = correct({ name: 'Whole yogurt' });
    expect(previewUndo(applied, { ...entry, previous: null }, { item, version: 2 })).toMatchObject({ result: 'valid', op: 'deactivate', plan: { revision: { item: { ...item, active: false } } } });
  });
});
