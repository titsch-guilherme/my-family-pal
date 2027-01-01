import { createWorker } from '@mfp/service-kit';
import { describe, expect, it } from 'vitest';
import { createFoodSuggestionsHandler } from '../src/adapters/inbound/sqs/food-suggestions-handler.ts';
import { DynamoBaseCatalogStore } from '../src/adapters/outbound/dynamodb/dynamo-base-catalog-store.ts';
import { OwnersWithBrands } from '../src/adapters/outbound/dynamodb/dynamo-branded-catalog.ts';
import { DynamoFoodSuggestions } from '../src/adapters/outbound/dynamodb/dynamo-food-suggestions.ts';
import { MemoryWriteStore } from '../src/adapters/outbound/memory/memory-write-store.ts';
import { collectSuggestion } from '../src/application/food-suggestions.ts';
import { approvedItem, suggestionOf, type FoodSuggestion, type Settlement } from '../src/domain/food-suggestion.ts';
import { newFamilyFood, type FamilyFood } from '../src/domain/food.ts';
import { ConcurrentUpdateError } from '../src/ports/write-store.ts';
import { FAMILY, NOW, OTHER_FAMILY } from './helpers.ts';
import { REASON, YOGURT, makeManagement } from './management-helpers.ts';

const REVIEW = 'AdminReviewFoodSuggestions';
const CODE = '0078000000017';
const ID = '78000000017';

const product = (over: Partial<FamilyFood> = {}): FamilyFood => ({
  ...newFamilyFood({
    foodId: 'f1', familyId: FAMILY, createdBy: 'M-ana', now: NOW, nextId: () => 'm1', name: 'Biscoito de aveia', brand: 'Serra', barcode: CODE, state: 'solid',
    basis: { kind: 'per100' }, values: { kcal: 450, proteinG: 8, carbsG: 60, fatG: 18 }, nutrients: { fiber: 6 }, measures: [{ kind: 'serving', baseAmount: 30 }], allergens: ['milk'],
  }),
  ...over,
});

const setUp = (ownersIn?: Parameters<typeof makeManagement>[1]) => {
  const api = makeManagement(undefined, ownersIn);
  const store = new MemoryWriteStore();
  const collect = collectSuggestion({ store, catalog: api.catalog, suggestions: api.suggestions, clock: { now: () => NOW } });
  const register = (over: Partial<FamilyFood> = {}) => {
    const data = product(over);
    store.records.set(`${data.familyId}#food#${data.foodId}`, { familyId: data.familyId, kind: 'food', id: data.foodId, version: 1, data });
    return collect(data);
  };
  /** A queue with `n` products. */
  const fill = async (n: number) => {
    const codes = Array.from({ length: n }, (_, i) => String(78_000_000_100 + i));
    for (const barcode of codes) await register({ foodId: barcode, barcode, name: `Produto ${barcode}` });
    return codes;
  };
  return { ...api, store, collect, register, fill };
};

describe('RF-BKO-CATBASE-006: o que entra na fila de sugestões', () => {
  it('C03: o produto com um código que o catálogo não tem entra sem dizer qual família ou pessoa o cadastrou', async () => {
    const { register, suggestions } = setUp();
    expect(await register()).toBe(true);
    const [suggestion] = [...suggestions.suggestions.values()];
    expect(suggestion).toMatchObject({ suggestionId: ID, state: 'pending', families: 1, values: { name: 'Biscoito de aveia', brand: 'Serra', barcode: CODE, per100: { kcal: 450 }, nutrientsPer100: { fiber: 6 } } });
    expect(JSON.stringify(suggestion)).not.toMatch(new RegExp(`${FAMILY}|M-ana|f1`));
  });

  it('conta as famílias uma vez cada, com ou sem o zero à esquerda, e fica com o que a primeira digitou', async () => {
    const { register, suggestions } = setUp();
    await register();
    expect(await register()).toBe(false);
    expect(await register({ familyId: OTHER_FAMILY, barcode: ID.padStart(12, '0'), name: 'Outro nome' })).toBe(true);
    expect([...suggestions.suggestions.values()]).toMatchObject([{ families: 2, values: { name: 'Biscoito de aveia' } }]);
  });

  it('não entram: sem código, cópia do catálogo base, código que o catálogo já tem e alimento já excluído', async () => {
    const { register, collect, catalog, suggestions } = setUp();
    const { item } = (await catalog.find(YOGURT))!;
    expect(item.barcode).not.toBeNull();
    for (const over of [{ barcode: null }, { fromBaseFoodId: YOGURT }, { barcode: `0${item.barcode}`.slice(-14) }]) expect(await register(over)).toBe(false);
    expect(await collect({ familyId: FAMILY, foodId: 'excluido' })).toBe(false);
    expect(suggestions.suggestions.size).toBe(0);
  });

  it('não entra: código de um produto de marca, com ou sem os zeros à esquerda', async () => {
    const { store, catalog, suggestions } = setUp();
    const keys: unknown[] = [];
    const client = {
      send: async ({ input }: { input: { TableName: string; Key: { SK: string } } }) => {
        keys.push([input.TableName, input.Key]);
        const active = { [`FOOD#off-${ID.padStart(14, '0')}`]: true, 'FOOD#off-00078000000024': false }[input.Key.SK];
        return active === undefined ? {} : { Item: { SK: input.Key.SK, data: { active } } };
      },
    };
    const collect = collectSuggestion({ store, catalog: new OwnersWithBrands(catalog, client as never, 'branded'), suggestions, clock: { now: () => NOW } });
    const register = (barcode: string) => {
      const data = product({ barcode });
      store.records.set(`${FAMILY}#food#${data.foodId}`, { familyId: FAMILY, kind: 'food', id: data.foodId, version: 1, data });
      return collect(data);
    };
    for (const barcode of [ID.padStart(12, '0'), CODE, ID.padStart(14, '0')]) expect(await register(barcode)).toBe(false);
    // One read for all the lengths of a code.
    expect(keys).toEqual(Array(3).fill(['branded', { PK: 'CATALOG#open-food-facts#17', SK: 'FOOD#off-00078000000017' }]));
    // This one left the load.
    expect(await register('0078000000024')).toBe(true);
    expect(suggestions.suggestions.size).toBe(1);
  });

  it('só a mensagem que falha volta para a fila, e o log não diz qual alimento', async () => {
    const lines: string[] = [];
    const worker = createWorker({ service: 'test', side: 'command', env: 'test', stream: { write: (line: string) => void lines.push(line) } });
    const record = (messageId: string, foodId: string) => ({ messageId, body: JSON.stringify({ detail: { correlationid: 'c', traceparent: '', familyid: FAMILY, data: { foodId } } }) });
    const handler = createFoodSuggestionsHandler(async ({ foodId }) => (foodId === 'ruim' ? Promise.reject(new Error('x')) : true), worker);
    expect(await handler({ Records: [record('1', 'bom'), record('2', 'ruim')] })).toEqual({ batchItemFailures: [{ itemIdentifier: '2' }] });
    expect(lines.join('')).not.toMatch(new RegExp(`${FAMILY}|"bom"`));
    // Without an error of the function, only this tells the alarm of the environment (ADR-0073).
    expect(lines.filter((line) => line.includes('"EventFailed":1'))).toHaveLength(1);
  });
});

describe('RF-BKO-CATBASE-006: o item de uma sugestão aprovada', () => {
  const suggestion = suggestionOf(product(), NOW)!;

  it('C01: leva o que a família digitou, com a origem de sugestão revisada e sem o selo', () => {
    expect(approvedItem(suggestion, undefined, () => 'b1')).toEqual({ foodId: 'b1', ...suggestion.values, active: true, verified: false, source: 'reviewed-suggestion' });
  });

  it('C01: o que a pessoa que revisa corrige vale sobre o que a família digitou', () => {
    expect(approvedItem(suggestion, { name: 'Biscoito integral de aveia' }, () => 'b1')).toMatchObject({ name: 'Biscoito integral de aveia', brand: 'Serra', verified: false });
  });
});

describe('RF-BKO-CATBASE-006: revisar as sugestões', () => {
  it('C01: aprovar cria o item com a origem de sugestão revisada e sem o selo, e tira a sugestão da fila', async () => {
    const { register, command, catalog, suggestions, trail } = setUp();
    await register();
    const decisions = [{ suggestionId: ID, decision: 'approve', edits: { name: 'Biscoito integral de aveia' } }];
    const preview = await command('caio', REVIEW, { decisions, reason: REASON, dryRun: true });
    expect(preview.body.result).toMatchObject({ effect: 'Cria 1 item no catálogo de todas as famílias, sem o selo Verificado.' });
    expect(suggestions.suggestions.get(ID)?.state).toBe('pending');
    const { body } = await command('caio', REVIEW, { decisions, reason: REASON, confirmationId: preview.body.result?.confirmationId });
    expect(body.result).toEqual({ approved: 1, rejected: 0, merged: 0, batchId: null });
    const foodId = await catalog.ownerOf(CODE);
    expect((await catalog.find(foodId ?? ''))?.item).toMatchObject({ name: 'Biscoito integral de aveia', brand: 'Serra', source: 'reviewed-suggestion', verified: false, active: true, per100: { kcal: 450 }, allergens: ['milk'] });
    expect(catalog.history.at(-1)).toMatchObject({ foodId, change: 'created', operatorName: expect.any(String), reason: REASON.text, batchId: null });
    expect(suggestions.settled).toMatchObject([{ suggestionId: ID, state: 'approved', baseFoodId: foodId }]);
    expect(catalog.outbox.at(-1)?.type).toBe('mfp.nutrition.BaseFoodChanged.v1');
    expect(trail.at(-1)).toMatchObject({ operation: REVIEW, result: 'done', changes: [{ field: `suggestion.${ID}`, before: 'pending', after: 'approved' }] });
  });

  it('C02: a duplicata sai da fila e nada é criado; recusar também', async () => {
    const { fill, confirm, catalog, suggestions } = setUp();
    const [a, b] = await fill(2);
    const size = catalog.items.size;
    const { body } = await confirm('caio', REVIEW, { decisions: [{ suggestionId: a, decision: 'duplicate', duplicateOf: YOGURT }, { suggestionId: b, decision: 'reject' }], reason: REASON });
    expect(body.result).toEqual({ approved: 0, rejected: 1, merged: 1, batchId: null });
    expect(catalog.items.size).toBe(size);
    expect(suggestions.settled).toMatchObject([{ state: 'duplicate', baseFoodId: YOGURT, reason: REASON.text }, { state: 'rejected', baseFoodId: null }]);
  });

  it('C02: o código de um produto de marca não vira item, e a sugestão sai da fila como repetida dele', async () => {
    const product = `off-${ID.padStart(14, '0')}`;
    const client = { send: async ({ input }: { input: { Key: { SK: string } } }) => (input.Key.SK === `FOOD#${product}` ? { Item: { SK: input.Key.SK, data: { active: true } } } : {}) };
    const { register, command, confirm, catalog, suggestions } = setUp((base) => new OwnersWithBrands(base, client as never, 'branded'));
    await register(); // Before the product was loaded.
    const size = catalog.items.size;
    const refused = async (decision: object) => (await command('caio', REVIEW, { decisions: [{ suggestionId: ID, ...decision }], reason: REASON, dryRun: true })).body.code;
    expect(await refused({ decision: 'approve' })).toBe('duplicate_barcode');
    expect(await refused({ decision: 'duplicate', duplicateOf: 'off-00078000000024' })).toBe('base_food_not_found');
    const { body } = await confirm('caio', REVIEW, { decisions: [{ suggestionId: ID, decision: 'duplicate', duplicateOf: product }], reason: REASON });
    expect(body.result).toEqual({ approved: 0, rejected: 0, merged: 1, batchId: null });
    expect(suggestions.settled).toMatchObject([{ suggestionId: ID, state: 'duplicate', baseFoodId: product }]);
    expect(catalog.items.size).toBe(size);
  });

  it('uma sugestão recusada não volta quando outra família cadastra o mesmo código', async () => {
    const { register, confirm, suggestions } = setUp();
    await register();
    await confirm('caio', REVIEW, { decisions: [{ suggestionId: ID, decision: 'reject' }], reason: REASON });
    await register({ familyId: OTHER_FAMILY });
    expect(suggestions.suggestions.get(ID)).toMatchObject({ state: 'rejected', families: 2 });
  });

  it('C04: 40 aprovações viram um lote, que se desfaz como um lote', async () => {
    const { fill, command, confirm, drain, batches, catalog } = setUp();
    const codes = await fill(41);
    const size = catalog.items.size;
    const { body } = await confirm('caio', REVIEW, { decisions: codes.map((suggestionId, i) => ({ suggestionId, decision: i === 40 ? 'reject' : 'approve' })), reason: REASON });
    expect(body.result).toMatchObject({ approved: 40, rejected: 1, merged: 0, batchId: 'L-0001' });
    await drain();
    expect(batches.batches.get('L-0001')).toMatchObject({ kind: 'suggestions', state: 'applied', operations: ['create'], counts: { lines: 40, created: 40, applied: 40, skipped: 0 } });
    expect(catalog.items.size).toBe(size + 40);
    expect(catalog.history.at(-1)).toMatchObject({ batchId: 'L-0001', reason: REASON.text });
    const undo = (await command('caio', 'AdminUndoCatalogBatch', { batchId: 'L-0001', reason: REASON })).body.result as { undoBatchId: string };
    await drain();
    await command('caio', 'AdminApplyCatalogBatch', { batchId: undo.undoBatchId, reason: REASON });
    await drain();
    expect((await catalog.find((await catalog.ownerOf(codes[0]!)) ?? ''))?.item.active).toBe(false);
  });

  it('uma decisão que não pode ser feita impede todas, e diz qual é', async () => {
    const { fill, register, confirm, command, suggestions, catalog } = setUp();
    const [a, b] = (await fill(2)) as [string, string];
    const refused = async (decisions: object[]) => (await command('caio', REVIEW, { decisions, reason: REASON, dryRun: true })).body;
    const { item } = (await catalog.find(YOGURT))!;
    expect(await refused([{ suggestionId: a, decision: 'approve' }, { suggestionId: 'nenhuma', decision: 'reject' }, { suggestionId: b, decision: 'approve', edits: { barcode: a } }])).toMatchObject({
      code: 'suggestions_refused',
      errors: [{ pointer: '/decisions/1' }, { pointer: '/decisions/2' }],
    });
    expect((await refused([{ suggestionId: a, decision: 'approve', edits: { barcode: item.barcode } }])).code).toBe('duplicate_barcode');
    expect((await refused([{ suggestionId: a, decision: 'duplicate' }])).code).toBe('base_food_not_found');
    expect((await refused([{ suggestionId: a, decision: 'reject' }, { suggestionId: a, decision: 'approve' }])).code).toBe('repeated_suggestion');
    expect(suggestions.settled).toEqual([]);
    await register();
    await confirm('caio', REVIEW, { decisions: [{ suggestionId: ID, decision: 'reject' }], reason: REASON });
    expect((await refused([{ suggestionId: ID, decision: 'approve' }])).code).toBe('suggestion_already_reviewed');
    expect((await command('bia', REVIEW, { decisions: [{ suggestionId: a, decision: 'reject' }], reason: REASON, dryRun: true })).status).toBe(403);
  });
});

describe('DynamoFoodSuggestions', () => {
  type Item = { Put?: { Item: Record<string, unknown> }; Update?: Record<string, unknown>; Delete?: { Key: object } };
  const canceled = (...codes: string[]) => Object.assign(new Error('x'), { name: 'TransactionCanceledException', CancellationReasons: codes.map((Code) => ({ Code })) });
  const recording = (answers: ReadonlyArray<unknown>) => {
    const sent: { TransactItems?: Item[] }[] = [];
    const send = async (command: unknown) => {
      const answer = answers[sent.push((command as { input: { TransactItems?: Item[] } }).input) - 1];
      if (answer instanceof Error) throw answer;
      return answer ?? {};
    };
    return { sent, client: { send } };
  };
  const suggestion = suggestionOf(product(), NOW) as FoodSuggestion;
  const known = { Responses: { t: [{ suggestion }] } };
  const settlement: Settlement = { suggestionId: ID, firstSeenAt: suggestion.firstSeenAt, state: 'rejected', baseFoodId: null, operatorId: 'caio', reason: 'r', at: NOW.toISOString() };
  const pointer = { PK: 'CATALOG#suggestions-pending', SK: `${suggestion.firstSeenAt}#${ID}` };

  it('a família só aparece na partição dela, e conta uma vez', async () => {
    const { client, sent } = recording([]);
    expect(await new DynamoFoodSuggestions(client, 't').add(FAMILY, suggestion)).toBe(true);
    const [mark, ...queue] = sent[1]!.TransactItems!.map(({ Put }) => Put!.Item);
    expect(mark).toEqual({ PK: `FAMILY#${FAMILY}`, SK: `SUGGESTED#${ID}`, entity: 'Suggested' });
    expect(queue).toMatchObject([{ PK: 'CATALOG#suggestions', SK: ID }, pointer]);
    expect(JSON.stringify(queue)).not.toContain(FAMILY);
    expect(await new DynamoFoodSuggestions(recording([known, canceled('ConditionalCheckFailed', 'None')]).client, 't').add(FAMILY, suggestion)).toBe(false);
  });

  it('duas famílias ao mesmo tempo: a segunda lê de novo e soma', async () => {
    const { client, sent } = recording([{}, canceled('None', 'ConditionalCheckFailed', 'None'), known]);
    expect(await new DynamoFoodSuggestions(client, 't').add(OTHER_FAMILY, suggestion)).toBe(true);
    expect(sent.at(-1)?.TransactItems?.[1]?.Update).toMatchObject({ UpdateExpression: 'SET suggestion.families = suggestion.families + :one' });
  });

  it('a revisão tira da fila, uma vez só, e a aprovação vai na transação do item', async () => {
    const { client, sent } = recording([]);
    expect(await new DynamoFoodSuggestions(client, 't').settle(settlement)).toBe(true);
    expect(sent[0]?.TransactItems).toMatchObject([{ Update: { ConditionExpression: 'suggestion.#state = :pending' } }, { Delete: { Key: pointer } }]);
    expect(await new DynamoFoodSuggestions(recording([canceled('ConditionalCheckFailed', 'None')]).client, 't').settle(settlement)).toBe(false);
    const { catalog, register, confirm } = setUp();
    await register();
    await confirm('caio', REVIEW, { decisions: [{ suggestionId: ID, decision: 'approve' }], reason: REASON });
    const entry = catalog.history.at(-1)!;
    const write = { before: undefined, item: (await catalog.find(entry.foodId))!.item, entry, event: { type: 'BaseFoodChanged', data: {} } as never, meta: { correlationId: 'c', traceparent: 't', causationId: 'k', actorType: 'admin' as const }, suggestion: settlement };
    const transaction = recording([]);
    await new DynamoBaseCatalogStore(transaction.client, 't').write(write);
    expect(transaction.sent[0]?.TransactItems?.at(-1)?.Delete?.Key).toEqual(pointer);
    await expect(new DynamoBaseCatalogStore(recording([canceled('None', 'ConditionalCheckFailed')]).client, 't').write(write)).rejects.toThrow(ConcurrentUpdateError);
  });
});
