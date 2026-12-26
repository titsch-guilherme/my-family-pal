// RF-BKO-CATBASE-005 (corrigir um item), com o histórico da RN-BKO-CATBASE-008 e o estado da RN-BKO-CATBASE-005.
import { describe, expect, it } from 'vitest';
import { reviseItem, type BaseItem } from '../src/domain/base-catalog.ts';
import { seedBaseFoods } from '../src/main/local.ts';
import { JUICE, REASON, YOGURT, makeManagement } from './management-helpers.ts';
import { NOW } from './helpers.ts';

const yogurt = seedBaseFoods().find((f) => f.foodId === YOGURT) as BaseItem;
const LESS_FAT = { ...yogurt.per100, fatG: 3 };
const update = (changes: object, more: object = {}) => ({ baseFoodId: YOGURT, expectedVersion: 1, changes, reason: REASON, ...more });
const NAME = 'AdminUpdateBaseFood';

describe('RF-BKO-CATBASE-005: corrigir um item', () => {
  it('C01: a prévia diz o efeito e não muda nada; a confirmação grava a versão nova, com autor, antes e depois e motivo', async () => {
    const api = makeManagement();
    const preview = await api.command('caio', NAME, update({ values: LESS_FAT }, { dryRun: true }));
    expect(preview.body.result).toMatchObject({
      effect: '"Iogurte natural integral" muda no catálogo de todas as famílias: gordura de 2,9 para 3; perde o selo Verificado.',
      target: { type: 'baseFood', id: YOGURT, label: 'Iogurte natural integral' },
    });
    expect([api.catalog.items.get(YOGURT)?.version, api.catalog.outbox]).toEqual([1, []]);

    const confirmed = update({ values: LESS_FAT }, { confirmationId: preview.body.result?.confirmationId });
    const saved = await api.command('caio', NAME, confirmed, 'the-same-key');
    expect(saved.body.result).toEqual({ version: 2, verified: false });
    expect(await api.command('caio', NAME, confirmed, 'the-same-key')).toEqual(saved);
    expect(api.catalog.items.get(YOGURT)).toMatchObject({ version: 2, item: { per100: LESS_FAT, name: yogurt.name } });
    const changes = [{ field: 'values.fatG', before: 2.9, after: 3 }, { field: 'verified', before: true, after: false }];
    expect(api.catalog.history).toEqual([
      { foodId: YOGURT, version: 2, at: NOW.toISOString(), change: 'updated', changes, previous: yogurt, operatorId: 'caio', operatorName: 'Caio', channel: 'web', reason: REASON.text, batchId: null },
    ]);
    expect(api.catalog.outbox).toMatchObject([
      { type: 'mfp.nutrition.BaseFoodChanged.v1', familyid: 'none', actortype: 'admin', data: { baseFoodId: YOGURT, version: 2, change: 'updated', batchId: null } },
    ]);
    expect(api.trail.map((r) => [r.result, r.target?.id, r.changes])).toEqual([['requested', YOGURT, undefined], ['done', YOGURT, changes]]);
    expect(api.logs.join('')).not.toContain(REASON.text);
  });

  it('C03: o selo cai com um valor nutricional novo, fica com os outros campos e volta com "Conferido no rótulo"', async () => {
    const api = makeManagement();
    expect((await api.confirm('caio', NAME, update({ name: 'Iogurte integral' }))).body.result).toEqual({ version: 2, verified: true });
    expect((await api.confirm('caio', NAME, update({ nutrients: { ...yogurt.nutrientsPer100, sodium: 51 } }, { expectedVersion: 2 }))).body.result).toEqual({ version: 3, verified: false });
    expect((await api.confirm('caio', NAME, update({ values: LESS_FAT }, { expectedVersion: 3, labelChecked: true }))).body.result).toEqual({ version: 4, verified: true });
  });

  it('o nome anterior volta com a tradução, mesmo com mais de 80 caracteres; um nome novo desse tamanho é recusado', async () => {
    const api = makeManagement();
    const long: BaseItem = { ...yogurt, name: `Yogurt, plain, ${'whole milk, '.repeat(8)}`.trim(), names: { 'pt-BR': 'Iogurte natural' }, translation: 'machine' };
    api.catalog.items.set(YOGURT, { version: 1, item: long });
    await api.confirm('caio', NAME, update({ name: 'Iogurte' }));
    expect(api.catalog.items.get(YOGURT)?.item).not.toHaveProperty('names');
    expect((await api.command('caio', NAME, update({ name: `${long.name} x` }, { expectedVersion: 2, dryRun: true }))).body.code).toBe('invalid-food-name');
    expect((await api.confirm('caio', NAME, update({ name: long.name }, { expectedVersion: 2 }))).body.result).toMatchObject({ version: 3 });
    expect(api.catalog.items.get(YOGURT)?.item).toEqual(long);
  });

  it('um valor devolvido como foi mostrado não é mudança: a carga guarda mais casas do que o operador vê', () => {
    const stored = { ...yogurt, per100: { kcal: 61.34, proteinG: 3.52, carbsG: 4.68, fatG: 2.91 } };
    const asShown = { kcal: 61.3, proteinG: 3.5, carbsG: 4.7, fatG: 2.9 };
    expect(reviseItem(stored, { values: asShown }, false, () => 'm')).toBeUndefined();
    const revision = reviseItem(stored, { name: 'Iogurte', values: { ...asShown, fatG: 3 } }, false, () => 'm');
    expect(revision?.item.per100).toEqual({ ...stored.per100, fatG: 3 });
    expect(revision?.changes.map(({ field }) => field)).toEqual(['name', 'values.fatG', 'verified']);
  });

  it('um nome novo tira a tradução do nome antigo; outra correção a mantém (DEC-1426)', () => {
    const translated: BaseItem = { ...yogurt, name: 'Yogurt, plain', names: { 'pt-BR': 'Iogurte natural' }, translation: 'machine' };
    const renamed = reviseItem(translated, { name: 'Iogurte integral' }, false, () => 'm')?.item;
    expect(renamed).toMatchObject({ name: 'Iogurte integral' });
    expect(renamed).not.toHaveProperty('names');
    expect(renamed).not.toHaveProperty('translation');
    expect(reviseItem(translated, { name: 'Yogurt, plain', brand: 'Serra' }, false, () => 'm')?.item).toMatchObject({ brand: 'Serra', names: { 'pt-BR': 'Iogurte natural' } });
  });

  it('aceita de volta as medidas da carga, com nomes de até 60 caracteres', () => {
    const measures = [{ measureId: 'usda-porcao-1', kind: 'custom', name: 'x'.repeat(60), baseAmount: 5717 }] as const;
    expect(reviseItem(yogurt, { measures: [...measures] }, false, () => 'm')?.item.measures).toEqual(measures);
    expect(() => reviseItem(yogurt, { measures: [{ ...measures[0], name: 'x'.repeat(61) }] }, false, () => 'm')).toThrow();
  });

  it('aceita os valores pela porção do rótulo e guarda por 100 g', () => {
    const revision = reviseItem(yogurt, { basis: { kind: 'perServing', servingAmount: 200 }, values: { kcal: 122, proteinG: 7, carbsG: 9.4, fatG: 6 } }, true, () => 'm');
    expect(revision?.item).toMatchObject({ per100: { kcal: 61, proteinG: 3.5, carbsG: 4.7, fatG: 3 }, verified: true });
  });

  it('desativa e reativa com motivo, sem apagar nada (RN-BKO-CATBASE-005)', async () => {
    const api = makeManagement();
    const preview = await api.command('rafa', NAME, update({ status: 'inactive' }, { dryRun: true }));
    expect(preview.body.result?.effect).toBe('"Iogurte natural integral" some das buscas das famílias e continua valendo onde já foi usado.');
    await api.confirm('rafa', NAME, update({ status: 'inactive' }));
    expect(api.catalog.items.get(YOGURT)?.item).toMatchObject({ active: false, verified: true });
    await api.confirm('rafa', NAME, update({ status: 'active' }, { expectedVersion: 2 }));
    expect(api.catalog.history.map((h) => [h.version, h.change, h.operatorName])).toEqual([[2, 'deactivated', 'Rafa'], [3, 'reactivated', 'Rafa']]);
  });

  it('o código de barras é único no catálogo, também contra um item inativo, e o antigo fica livre (RN-BKO-CATBASE-003)', async () => {
    const api = makeManagement();
    const code = yogurt.barcode as string;
    const juice = (barcode: string | null, expectedVersion: number) => ({ ...update({ barcode }, { expectedVersion }), baseFoodId: JUICE });
    await api.confirm('caio', NAME, update({ status: 'inactive' }));
    const taken = await api.confirm('caio', NAME, juice(code, 1));
    expect([taken.status, taken.body.code, taken.body.detail]).toEqual([409, 'duplicate_barcode', 'Já existe um item com este código: Iogurte natural integral.']);
    await api.confirm('caio', NAME, update({ barcode: null }, { expectedVersion: 2 }));
    expect((await api.confirm('caio', NAME, juice(code, 1))).status).toBe(200);
  });

  it('recusa o que não muda nada, a versão antiga, o item que não existe, o valor inválido e a falta de motivo', async () => {
    const api = makeManagement();
    const codeOf = async (body: object) => (await api.confirm('caio', NAME, body)).body.code;
    expect(await codeOf(update({ name: yogurt.name }))).toBe('no_changes');
    expect(await codeOf(update({ name: 'Outro' }, { expectedVersion: 3 }))).toBe('version_conflict');
    expect(await codeOf({ ...update({ name: 'Outro' }), baseFoodId: 'nenhum' })).toBe('base_food_not_found');
    expect(await codeOf(update({ values: { kcal: 400, proteinG: 50, carbsG: 50, fatG: 10 } }))).toBe('macros-over-100');
    expect(await codeOf(update({ name: 'Outro' }, { reason: undefined }))).toBe('reason_required');
    expect(api.catalog.history).toEqual([]);
  });

  it('só curador e administrador alteram (RN-BKO-CATBASE-001)', async () => {
    const api = makeManagement();
    expect(await api.confirm('bia', NAME, update({ name: 'Outro' }))).toMatchObject({ status: 403, body: { code: 'role_not_allowed' } });
  });
});
