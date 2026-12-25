// RF-BKO-CATBASE-001: o operador acha um item do catálogo base por texto, código ou id, e filtra.
import AdminGetBaseFood from '@mfp/contracts/nutrition/admin/queries/AdminGetBaseFood.v1.json' with { type: 'json' };
import AdminSearchBaseFoods from '@mfp/contracts/nutrition/admin/queries/AdminSearchBaseFoods.v1.json' with { type: 'json' };
import { Ajv2020 } from 'ajv/dist/2020.js';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readArtifact } from '../src/adapters/outbound/search/base-index.ts';
import { detailOf, originOf } from '../src/domain/base-catalog.ts';
import { LOADED, makeManagement, managedFood } from './management-helpers.ts';

const YOGURT = managedFood({ foodId: 'yogurt', name: 'Yogurt, plain, whole milk', brand: 'Fazenda', barcode: '012345678905', per100: { kcal: 61.34, proteinG: 3.52, carbsG: 4.68, fatG: 2.91 } });
const OATS = managedFood({ foodId: 'oats', name: 'Açaí com aveia', barcode: null, origin: 'open-food-facts', verified: false, category: 'grains-and-cereals' });
const OLD = managedFood({ foodId: 'old', name: 'Zero cola', barcode: null, origin: 'open-food-facts', verified: false, active: false, category: null });
const FOODS = [OLD, YOGURT, OATS];
const SEARCH = 'AdminSearchBaseFoods';
const idsOf = ({ body }: { body: { items: { baseFoodId: string }[] } }) => body.items.map((i) => i.baseFoodId);

describe('RF-BKO-CATBASE-001: consultar o catálogo base', () => {
  it('C01: acha pelo código de barras, com ou sem o zero à esquerda, e abre o item com valores, origem, estado, selo e data', async () => {
    const api = makeManagement(FOODS);
    const found = await api.query(SEARCH, {}, { term: '0012345678905' });
    expect(found.body).toEqual({
      items: [{
        baseFoodId: 'yogurt', name: YOGURT.name, brand: 'Fazenda', barcode: '012345678905', category: 'dairy', origin: 'usda', status: 'active', verified: true, energyKcalPer100: 61.3, state: 'solid', version: 1,
      }],
      total: 1,
      nextCursor: null,
    });
    const { body } = await api.query('AdminGetBaseFood', { baseFoodId: 'yogurt' });
    expect(body.item).toMatchObject({ values: { kcal: 61.3, proteinG: 3.5, carbsG: 4.7, fatG: 2.9 }, origin: 'usda', status: 'active', verified: true, updatedAt: LOADED });
    expect(Object.keys(body.item).filter((field) => !(field in AdminGetBaseFood.properties.result.properties.item.properties))).toEqual([]);
    for (const field of AdminSearchBaseFoods.properties.result.properties.items.items.required) expect(found.body.items[0]).toHaveProperty(field);
  });

  it('C01: todo item da carga cabe no contrato da ficha, também as medidas de nome longo', () => {
    const fits = new Ajv2020({ strict: false, validateFormats: false, multipleOfPrecision: 6 }).compile(AdminGetBaseFood.properties.result.properties.item);
    const gz = readFileSync(new URL('../../../../../ferramentas-de-carga/alimentos/artefato/alimentos-base.jsonl.gz', import.meta.url));
    const wrong = readArtifact(gz).filter((food) => !fits(detailOf(managedFood({ ...food, origin: 'usda' }))));
    expect(wrong.map(({ foodId }) => foodId)).toEqual([]);
  });

  it('acha por palavras do nome e da marca, em qualquer ordem e sem acentos, e pelo id', async () => {
    const api = makeManagement(FOODS);
    expect(idsOf(await api.query(SEARCH, {}, { term: 'fazenda milk yogurt' }))).toEqual(['yogurt']);
    expect(idsOf(await api.query(SEARCH, {}, { term: 'acai' }))).toEqual(['oats']);
    expect(idsOf(await api.query(SEARCH, {}, { term: 'old' }))).toEqual(['old']);
    expect(idsOf(await api.query(SEARCH, {}, { term: '--' }))).toEqual([]);
  });

  it('acha também pelo nome traduzido que as famílias veem', async () => {
    const api = makeManagement([managedFood({ foodId: 'butter', name: 'Butter, salted', names: { 'pt-BR': 'Manteiga, com sal' } }), managedFood({ foodId: 'oil', name: 'Oil, olive' })]);
    expect(idsOf(await api.query(SEARCH, {}, { term: 'manteiga' }))).toEqual(['butter']);
    expect(idsOf(await api.query(SEARCH, {}, { term: 'butter' }))).toEqual(['butter']);
  });

  it('C02: aplica os filtros juntos e mostra 50 por página, por nome', async () => {
    const api = makeManagement(FOODS);
    expect(idsOf(await api.query(SEARCH, { origin: 'open-food-facts', status: 'active', verified: 'false' }))).toEqual(['oats']);
    expect(idsOf(await api.query(SEARCH, { status: 'inactive' }))).toEqual(['old']);
    expect(idsOf(await api.query(SEARCH, { category: 'grains-and-cereals' }))).toEqual(['oats']);
    expect(idsOf(await api.query(SEARCH, {}))).toEqual(['oats', 'yogurt', 'old']);

    const many = makeManagement(Array.from({ length: 120 }, (_, n) => managedFood({ foodId: `f${n}`, name: `Item ${String(n).padStart(3, '0')}` })));
    const first = await many.query(SEARCH, {}, { term: 'item' });
    expect([first.body.items.length, first.body.total]).toEqual([50, 120]);
    const last = await many.query(SEARCH, { cursor: (await many.query(SEARCH, { cursor: first.body.nextCursor }, { term: 'item' })).body.nextCursor }, { term: 'item' });
    expect([last.body.items.length, last.body.items[0].name, last.body.nextCursor]).toEqual([20, 'Item 100', null]);
    expect((await many.query(SEARCH, { cursor: first.body.nextCursor }, { term: 'outro' })).body.code).toBe('invalid-cursor');
  });

  it('o termo fica fora da URL, do cursor e do log, e vai para a trilha', async () => {
    const api = makeManagement([...FOODS, YOGURT, OATS]);
    expect((await api.query(SEARCH, { term: 'fazenda' })).status).toBe(400);
    const { body } = await api.query(SEARCH, { limit: '1' }, { term: 'fazenda' });
    expect(Buffer.from(body.nextCursor, 'base64url').toString()).not.toContain('fazenda');
    expect(api.logs.join('')).not.toContain('"fazenda"');
    expect(api.trail.at(-1)).toMatchObject({ operation: SEARCH, term: 'fazenda', result: 'done' });
  });

  it('diz de onde o item veio (RN-BKO-CATBASE-002) e que um id não existe', async () => {
    expect(['usda-foundation', 'usda-sr-legacy', 'open-food-facts', 'reviewed-suggestion', 'team', undefined].map(originOf)).toEqual(['usda', 'usda', 'open-food-facts', 'reviewed-suggestion', 'team', 'team']);
    expect(await makeManagement(FOODS).query('AdminGetBaseFood', { baseFoodId: 'nenhum' })).toMatchObject({ status: 404, body: { code: 'base_food_not_found' } });
  });
});
