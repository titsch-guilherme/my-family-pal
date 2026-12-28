// ADR-0078, amendment of 2026-12-20 (DEC-900): in nutrition the aggregate is the document. A query of one item accepts
// `minVersion` of that item; every query accepts `versions` (`<kind>/<id>:<version>` pairs) and waits for the pairs of
// the kinds it reads. While the projection is behind, 409 `projection-behind` with `Retry-After`, also when the document
// is not there yet; a removed document is caught up by its tombstone. Without the parameters nothing changes.
import { NUTRITION_READ_SCOPES, type ProjectionQueryName } from '@mfp/contracts/nutrition/read-scopes.ts';
import { describe, expect, it } from 'vitest';
import { DynamoReadModel } from '../src/adapters/outbound/dynamodb/dynamo-read-model.ts';
import { REMOVED_FOR_GOOD, type MirroredKind } from '../src/ports/read-model.ts';
import { TODAY, entry, kcalTarget, seedEntries, seedFavorite, seedRestrictions, seedTargets } from './diary-helpers.ts';
import { FAMILY, MEMBERS, PEOPLE, familyFood, foodEvent, makeHarness, queryUrl } from './helpers.ts';
import { WEEK, seedMenu } from './menu-helpers.ts';
import { recipe, seedRecipes } from './recipe-helpers.ts';

const me = { memberId: MEMBERS.guilherme };
const nutritionEvent = (name: string, data: object) => ({ ...foodEvent('FoodDeleted', 'x'), type: `mfp.nutrition.${name}.v1`, data });

describe('ADR-0078 minVersion e versions nas consultas da alimentação (DEC-900)', () => {
  it('[RF-APP-DADOS-006] a recipe just created: 409 with Retry-After until projected, then the recipe; 404 still means not found', async () => {
    const h = await makeHarness();
    const res = await h.app.inject({
      method: 'GET',
      url: queryUrl('GetRecipe', { familyId: FAMILY, recipeId: 'R1', minVersion: '1' }),
      headers: { 'x-dev-actor': JSON.stringify({ userId: PEOPLE.guilherme.userId, memberships: { [FAMILY]: 'admin' } }) },
    });
    expect(res.statusCode).toBe(409);
    expect(res.json().code).toBe('projection-behind');
    expect(res.headers['retry-after']).toBeDefined();
    expect((await h.get(PEOPLE.guilherme, 'GetRecipe', { recipeId: 'R1' })).status).toBe(404);
    await seedRecipes(h.views, recipe({ recipeId: 'R1' }));
    expect((await h.get(PEOPLE.guilherme, 'GetRecipe', { recipeId: 'R1', minVersion: '1' })).status).toBe(200);
    expect((await h.get(PEOPLE.guilherme, 'GetRecipe', { recipeId: 'R1', minVersion: '2' })).status).toBe(409);
  });

  it('[RF-APP-DADOS-006] the diary waits for the entries just recorded and only for the kinds it reads', async () => {
    const h = await makeHarness();
    const e = entry({ entryId: 'E1', ...me });
    const versions = `entry/${MEMBERS.guilherme}#${TODAY}#E1:1`;
    const diary = (v: string) => h.get<{ entries: unknown[] }>(PEOPLE.guilherme, 'GetFoodDiary', { ...me, date: TODAY, versions: v });
    expect((await diary(versions)).status).toBe(409);
    await seedEntries(h.views, e);
    expect((await diary(versions)).body.entries).toHaveLength(1);
    expect((await diary('recipe/R9:4,unknownkind/Z:1')).status).toBe(200);
    expect((await diary(`${versions},menu/${WEEK}:1`)).status).toBe(409);
  });

  it('[RF-APP-DADOS-006] a removed document is caught up once its tombstone is projected, food included', async () => {
    const h = await makeHarness();
    const food = familyFood();
    h.source.put(food);
    await h.container.project(foodEvent('FoodCreated', food.foodId));
    const search = () => h.get<{ items: Array<{ foodId: string }> }>(PEOPLE.guilherme, 'SearchFoods', { text: 'padaria', versions: `food/${food.foodId}:2` });
    expect((await search()).status).toBe(409);
    h.source.remove(FAMILY, food.foodId);
    await h.container.project(foodEvent('FoodDeleted', food.foodId, 'EVT2'));
    const after = await search();
    expect(after.status).toBe(200);
    expect(after.body.items.map((i) => i.foodId)).not.toContain(food.foodId);
    // A late copy never brings it back.
    expect(await h.views.putFamilyFoodIfNewer({ ...food, version: 5 })).toBe('skipped');
  });

  it('[RF-APP-DADOS-006] a document created and removed before the projector saw it leaves a tombstone too', async () => {
    const h = await makeHarness();
    await h.container.project(nutritionEvent('DiaryEntryDeleted', { ...me, date: TODAY, entryId: 'E1' }));
    await h.container.project(nutritionEvent('RecipeDeleted', { recipeId: 'R1' }));
    expect((await h.get(PEOPLE.guilherme, 'GetFoodDiary', { ...me, date: TODAY, versions: `entry/${MEMBERS.guilherme}#${TODAY}#E1:2` })).status).toBe(200);
    expect((await h.get(PEOPLE.guilherme, 'SearchRecipes', { versions: 'recipe/R1:2' })).status).toBe(200);
  });

  it('[RF-APP-DADOS-006] a late copy never brings a removed recipe or diary entry back', async () => {
    const h = await makeHarness();
    const entryId = `${MEMBERS.guilherme}#${TODAY}#E1`;
    const copy = (kind: MirroredKind, id: string, version: number, data: object) => ({ familyId: FAMILY, kind, id, version, data });
    await h.views.putRecordIfNewer(copy('recipe', 'R1', 1, recipe({ recipeId: 'R1' })));
    await h.views.putRecordIfNewer(copy('entry', entryId, 1, entry({ entryId: 'E1', ...me })));
    await h.container.project(nutritionEvent('RecipeDeleted', { recipeId: 'R1' }));
    await h.container.project(nutritionEvent('DiaryEntryDeleted', { ...me, date: TODAY, entryId: 'E1' }));
    // Another delivery had read version 2 before the removal, and writes it only now.
    expect(await h.views.putRecordIfNewer(copy('recipe', 'R1', 2, recipe({ recipeId: 'R1' })))).toBe('skipped');
    expect(await h.views.putRecordIfNewer(copy('entry', entryId, 2, entry({ entryId: 'E1', ...me })))).toBe('skipped');
    expect((await h.get(PEOPLE.guilherme, 'GetRecipe', { recipeId: 'R1' })).status).toBe(404);
  });

  it('[RF-APP-DADOS-006] the target history is projected before the target, the only one of the two in versions (DEC-317)', async () => {
    const h = await makeHarness();
    const put = (kind: MirroredKind, id: string) => h.source.putRecord({ familyId: FAMILY, kind, id, version: 1, data: { ...me, targets: null, changedAt: '2026-12-08T12:00:00.000Z' } });
    put('targets', MEMBERS.guilherme);
    put('targetsversion', `${MEMBERS.guilherme}#2026-12-08T12:00:00.000Z#V1`);
    const order: string[] = [];
    const original = h.views.putRecordIfNewer.bind(h.views);
    h.views.putRecordIfNewer = (record) => (order.push(record.kind), original(record));
    await h.container.project(nutritionEvent('MacroTargetsSet', me));
    expect(order).toEqual(['targetsversion', 'targets']);
  });

  it('[RF-APP-DADOS-006] whoever is not of the family gets 403, never the 409; a malformed pair is 400', async () => {
    const h = await makeHarness();
    expect((await h.get(PEOPLE.outsider, 'SearchRecipes', { versions: 'recipe/R1:1' })).status).toBe(403);
    for (const versions of ['recipe/R1', 'recipe/R1:0', 'R1:1', 'recipe/R1:1;']) {
      expect((await h.get(PEOPLE.guilherme, 'SearchRecipes', { versions })).status, versions).toBe(400);
    }
  });

  it('[RF-APP-DADOS-006] the read scopes name every kind each query reads from the projection', async () => {
    const h = await makeHarness([familyFood()]);
    const { foodId } = familyFood();
    await seedRecipes(h.views, recipe({ recipeId: 'R1' }));
    await seedEntries(h.views, entry({ entryId: 'E1', ...me, sourceId: foodId }));
    await seedTargets(h.views, MEMBERS.guilherme, kcalTarget(2000));
    await seedRestrictions(h.views, MEMBERS.guilherme, [], []);
    await seedFavorite(h.views, MEMBERS.guilherme, foodId);
    await h.views.putRecordIfNewer({ familyId: FAMILY, kind: 'favorite', id: `${MEMBERS.guilherme}#recipe#R1`, version: 1, data: { ...me, itemKind: 'recipe', itemId: 'R1', favorite: true, at: '2026-12-07T10:00:00.000Z' } });
    await h.views.putRecordIfNewer({ familyId: FAMILY, kind: 'dailyfoods', id: MEMBERS.guilherme, version: 1, data: { ...me, items: [{ foodId, measureId: 'gram', ownMeasure: false, quantity: 30, baseAmount: 30 }] } });
    await seedMenu(h.views);
    const read = new Set<string>();
    const { getRecord, listRecords, listStored, getFamilyFood, listFamilyFoods } = h.views;
    h.views.getRecord = ((f: string, kind: MirroredKind, id: string) => (read.add(kind), getRecord.call(h.views, f, kind, id))) as typeof getRecord;
    h.views.listRecords = ((f: string, kind: MirroredKind, p: string) => (read.add(kind), listRecords.call(h.views, f, kind, p))) as typeof listRecords;
    h.views.listStored = (f, kind, p) => (read.add(kind), listStored.call(h.views, f, kind, p));
    h.views.getFamilyFood = (f, id) => (read.add('food'), getFamilyFood.call(h.views, f, id));
    h.views.listFamilyFoods = (f) => (read.add('food'), listFamilyFoods.call(h.views, f));
    const params: Record<ProjectionQueryName, Record<string, string>> = {
      SearchFoods: { text: 'padaria' },
      GetFood: { foodId },
      LookupFoodByBarcode: { barcode: '7891000000000' },
      GetFoodDiary: { ...me, date: TODAY },
      ListRecentAndFavoriteItems: me,
      GetMemberMacroTargets: { ...me, includeHistory: 'true' },
      CalculateSuggestedMacroTargets: me,
      GetDietaryRestrictions: me,
      SearchRecipes: {},
      GetRecipe: { recipeId: 'R1' },
      SearchBaseRecipes: {},
      GetBaseRecipe: { baseRecipeId: 'receita-feijao-caseiro' },
      GetWeeklyMenu: { weekStart: WEEK },
      GetMenuSetupGuide: {},
      GetHomeNutritionSummary: { date: TODAY, from: TODAY },
      GetShoppingList: {},
    };
    // PreviewMenuDay is answered by the command side (ADR-0092).
    const { PreviewMenuDay: _onTheCommandSide, ...projected } = NUTRITION_READ_SCOPES;
    for (const [query, scope] of Object.entries(projected)) {
      read.clear();
      const reply = await h.get(PEOPLE.guilherme, query, params[query as ProjectionQueryName]);
      expect(reply.status, `${query}: ${JSON.stringify(reply.body)}`).toBe(200);
      read.delete('targetsversion'); // projected before `targets`, see the test above
      expect([...scope.kinds].sort(), query).toEqual([...read].sort());
    }
  });
});

describe('ADR-0078 progresso por documento no DynamoDB', () => {
  const model = (answer: unknown) => {
    const sent: Array<{ name: string; input: Record<string, unknown> }> = [];
    const client = { send: async (command: object) => (sent.push({ name: command.constructor.name, input: (command as { input: Record<string, unknown> }).input }), answer) };
    return { sent, views: new DynamoReadModel(client as never, 'read') };
  };

  it('[RF-APP-DADOS-006] reads the version or the tombstone of a document, food or record', async () => {
    const at = model({ Item: { version: 3 } });
    expect(await at.views.progressOf(FAMILY, 'food', 'F1')).toEqual({ version: 3 });
    expect(at.sent[0]!.input.Key).toEqual({ PK: `FAMILY#${FAMILY}`, SK: 'FOOD#F1' });
    expect(await model({ Item: { version: 3, deleted: true } }).views.progressOf(FAMILY, 'recipe', 'R1')).toBe('removed');
    expect(await model({}).views.progressOf(FAMILY, 'menu', WEEK)).toBeUndefined();
  });

  it('[RF-APP-DADOS-006] a removed food becomes a tombstone that expires, and the list leaves it out', async () => {
    const { sent, views } = model({});
    await views.deleteFamilyFood(FAMILY, 'F1');
    expect(sent[0]!.name).toBe('PutCommand');
    expect(sent[0]!.input.Item).toMatchObject({ SK: 'FOOD#F1', deleted: true, version: REMOVED_FOR_GOOD, expiresAt: expect.any(Number) });
    const view = familyFood();
    expect(await model({ Items: [{ version: 1, view }, { version: REMOVED_FOR_GOOD, deleted: true }] }).views.listFamilyFoods(FAMILY)).toEqual([view]);
  });
});
