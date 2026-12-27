import AdminListFoodSuggestions from '@mfp/contracts/nutrition/admin/queries/AdminListFoodSuggestions.v1.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';
import { DynamoBrandedProducts } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { DynamoFoodSuggestions } from '../src/adapters/outbound/dynamodb/dynamo-food-suggestions.ts';
import { MemoryFoodSuggestions } from '../src/adapters/outbound/memory/memory-food-suggestions.ts';
import type { StoredSuggestion } from '../src/domain/food-suggestion.ts';
import { makeManagement, managedFood } from './management-helpers.ts';

const LIST = 'AdminListFoodSuggestions';
const suggestion = (n: number, values: Partial<StoredSuggestion['values']> = {}): StoredSuggestion => ({
  suggestionId: `s${n}`,
  state: 'pending',
  values: { name: `Produto ${n}`, brand: null, barcode: String(78_000_000_000 + n), state: 'solid', per100: { kcal: 450, proteinG: 8, carbsG: 60, fatG: 18 }, ...values },
  families: 3,
  firstSeenAt: new Date(Date.UTC(2026, 11, 1, 0, n)).toISOString(),
});
const list = (suggestions: ReadonlyArray<StoredSuggestion>, foods = [managedFood()]) => makeManagement(foods, {}, undefined, undefined, new MemoryFoodSuggestions(suggestions));

describe('RF-BKO-CATBASE-006: fila de sugestões', () => {
  it('C03: mostra o produto e quantas famílias o cadastraram, nunca quais, da mais antiga', async () => {
    const { body } = await list([suggestion(2), suggestion(1), { ...suggestion(0), state: 'approved' }]).query(LIST, {});
    expect(body.items.map(({ suggestionId }: { suggestionId: string }) => suggestionId)).toEqual(['s1', 's2']);
    expect(body.items[0]).toEqual({
      suggestionId: 's1', barcode: '78000000001', name: 'Produto 1', brand: null, energyKcalPer100: 450, proteinGPer100: 8, carbsGPer100: 60, fatGPer100: 18, state: 'solid', familiesCount: 3, firstSeenAt: '2026-12-01T00:01:00.000Z', possibleDuplicateOf: null,
    });
    expect(Object.keys(body.items[0]).filter((field) => !(field in AdminListFoodSuggestions.properties.result.properties.items.items.properties))).toEqual([]);
  });

  it('C02: aponta o item parecido, pelo código ou pelo nome e marca', async () => {
    const foods = [managedFood({ foodId: 'a', barcode: '0078000000001' }), managedFood({ foodId: 'b', barcode: null, name: 'Pão Integral', brand: 'Serra' })];
    const { body } = await list([suggestion(1), suggestion(2, { name: 'pao integral', brand: 'SERRA' }), suggestion(3, { name: 'pao integral' })], foods).query(LIST, {});
    expect(body.items.map(({ possibleDuplicateOf }: { possibleDuplicateOf: string | null }) => possibleDuplicateOf)).toEqual(['a', 'b', null]);
  });

  it('C02: aponta o produto de marca com o mesmo código, quando o catálogo da equipe não tem um item parecido', async () => {
    const asked: unknown[] = [];
    const client = {
      send: async ({ input }: { input: { RequestItems: Record<string, { Keys: { PK: string; SK: string }[] }> } }) => {
        asked.push(input.RequestItems);
        return { Responses: { branded: [{ data: { foodId: 'off-00078000000002', active: true } }, { data: { foodId: 'off-00078000000003', active: false } }] } };
      },
    };
    const queue = new MemoryFoodSuggestions([suggestion(1), suggestion(2), suggestion(3), suggestion(4, { barcode: null })]);
    const { body } = await makeManagement([managedFood({ foodId: 'a', barcode: '78000000001' })], {}, undefined, undefined, queue, new DynamoBrandedProducts(client as never, 'branded')).query(LIST, {});
    expect(body.items.map(({ possibleDuplicateOf }: { possibleDuplicateOf: string | null }) => possibleDuplicateOf)).toEqual(['a', 'off-00078000000002', null, null]);
    expect(asked).toEqual([{ branded: { Keys: ['01', '02', '03'].map((n) => ({ PK: `CATALOG#open-food-facts#${n}`, SK: `FOOD#off-000780000000${n}` })) } }]);
  });

  it('50 por página, e quem só consulta não abre a fila', async () => {
    const api = list(Array.from({ length: 60 }, (_, n) => suggestion(n)));
    const first = (await api.query(LIST, {})).body;
    const second = (await api.query(LIST, { cursor: first.nextCursor })).body;
    expect([first.items.length, second.items.length, second.items[0].suggestionId, second.nextCursor]).toEqual([50, 10, 's50', null]);
    expect((await api.query(LIST, { cursor: 'x' })).status).toBe(400);
    expect((await api.query(LIST, {}, undefined, 'bia')).status).toBe(403);
  });

  it('lê a fila na ordem e deixa de fora a que acabou de ser revisada', async () => {
    const [a, b] = [suggestion(1), { ...suggestion(2), state: 'rejected' as const }];
    const rows = [a, b, suggestion(3)].map(({ suggestionId, firstSeenAt }) => ({ SK: `${firstSeenAt}#${suggestionId}`, suggestionId }));
    const answers: unknown[] = [{ Items: rows }, { Responses: { t: [{ suggestion: b }, { suggestion: a }] } }];
    const store = new DynamoFoodSuggestions({ send: async () => answers.shift() }, 't');
    expect(await store.pending({ limit: 2 })).toEqual({ suggestions: [a], next: rows[1]?.SK });
  });
});
