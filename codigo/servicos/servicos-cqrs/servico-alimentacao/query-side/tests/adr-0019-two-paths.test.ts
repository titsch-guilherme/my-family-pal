import type { CloudEvent } from '@mfp/contracts';
import { describe, expect, it } from 'vitest';
import { MEMBERS, PEOPLE, makeHarness, type Person } from '../../command-side/tests/helpers.ts';
import { NEXT_WEEK, WEEK, exampleTargets, menuOf, seedRecipes } from '../../command-side/tests/menu-helpers.ts';
import { MemoryReadModel, MemoryWriteModelSource } from '../src/adapters/outbound/memory/memory-read-model.ts';
import { createProjector } from '../src/application/projector.ts';
import type { FamilyFoodView } from '../src/domain/food-view.ts';
import type { MirroredRecord } from '../src/ports/read-model.ts';
import { FAMILY } from './helpers.ts';

// The command publishes its events on the bus itself and the Pipe delivers them again, later and in the order of the
// commits (ADR-0093). Each delivery re-reads the write table as it is at that moment, so the test
// replays the commits one by one with the deliveries of both paths between them.

/** The write table and the outbox after one command. */
interface Commit {
  readonly records: ReadonlyArray<MirroredRecord>;
  readonly events: ReadonlyArray<CloudEvent>;
}

const TODAY = '2026-12-08';

/** Foods, recipes, diary, targets, restrictions, favorites, menus and shopping: made, changed and removed. */
const history = async (): Promise<Commit[]> => {
  const h = await makeHarness();
  const commits: Commit[] = [];
  let seen = 0;
  const snapshot = () => {
    commits.push({ records: structuredClone([...h.store.records.values()]) as MirroredRecord[], events: h.store.outbox.slice(seen) });
    seen = h.store.outbox.length;
  };
  const act = async <T = Record<string, unknown>>(name: string, body: object, who: Person = PEOPLE.guilherme): Promise<T> => {
    const result = await h.ok<T>(who, name, { familyId: FAMILY, ...body });
    snapshot();
    return result;
  };
  const recipes = Object.values(await seedRecipes(h));
  snapshot();
  await exampleTargets(h);
  snapshot();
  const food = { name: 'Queijo da feira', state: 'solid', basis: { kind: 'per100' }, values: { kcal: 300, proteinG: 20, carbsG: 3, fatG: 24 } };
  const { foodId } = await act<{ foodId: string }>('CreateFood', food);
  await act('UpdateFood', { foodId, values: { kcal: 310, proteinG: 21, carbsG: 3, fatG: 24 } });
  await act('SetFoodMenuMeals', { foodId, meals: ['breakfast'] });
  await act('SetDailyFood', { memberId: MEMBERS.guilherme, foodId, amount: { measureId: 'gram', quantity: 30 } });
  await act('SetDailyFood', { memberId: MEMBERS.guilherme, foodId, amount: null });
  const log = { memberId: MEMBERS.guilherme, date: TODAY, meal: 'lunch', items: [{ kind: 'food', foodId, measureId: 'gram', quantity: 50 }] };
  const { entryIds } = await act<{ entryIds: string[] }>('LogFood', log);
  await act('LogFood', { ...log, meal: 'dinner' });
  await act('DeleteDiaryEntry', { entryId: entryIds[0] });
  await act('SetDietaryRestrictions', { memberId: MEMBERS.guilherme, restrictions: ['lactose-intolerance'], diet: null });
  const favorite = { memberId: MEMBERS.guilherme, itemKind: 'recipe', itemId: recipes[1] };
  await act('SetFavoriteItem', { ...favorite, favorite: true });
  await act('SetFavoriteItem', { ...favorite, favorite: false });
  await act('SetFavoriteItem', { ...favorite, favorite: true });
  await act('GenerateWeeklyMenu', { weekStart: WEEK });
  await act('ApproveWeeklyMenu', { menuId: menuOf(h)?.menuId });
  await act('AddShoppingItems', { texts: ['Leite'] });
  await act('DiscardWeeklyMenu', { menuId: menuOf(h)?.menuId });
  await act('GenerateWeeklyMenu', { weekStart: WEEK });
  await act('GenerateWeeklyMenu', { weekStart: NEXT_WEEK });
  await act('DeleteRecipe', { recipeId: recipes[0] });
  await act('DeleteFood', { foodId });
  return commits;
};

const seeded = (seed: number) => () => {
  seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
  return seed / 2_147_483_648;
};

/** The query side over a write table that moves from commit to commit. */
const consumer = () => {
  const source = new MemoryWriteModelSource();
  const views = new MemoryReadModel();
  const project = createProjector(source, views);
  const moveTo = ({ records }: Commit) => {
    source.records.clear();
    source.foods.clear();
    for (const record of records) {
      if ((record.kind as string) === 'food') source.put(record.data as FamilyFoodView);
      else source.putRecord(record);
    }
  };
  /** What a person can read: the tombstones only say that something is gone. */
  const state = () => ({
    foods: new Map(views.foods),
    records: new Map([...views.records].filter(([, { deleted }]) => !deleted)),
  });
  return { project, moveTo, state };
};

const pipeAlone = async (commits: ReadonlyArray<Commit>) => {
  const { project, moveTo, state } = consumer();
  for (const commit of commits) {
    moveTo(commit);
    for (const event of commit.events) await project(event);
  }
  return state();
};

const RUNS = 200;

describe('two deliveries of the nutrition events (ADR-0019)', () => {
  it('the copies end up as the Pipe alone leaves them, whatever the first path loses, repeats or swaps', async () => {
    const commits = await history();
    const types = new Set(commits.flatMap(({ events }) => events.map(({ type }) => type.replace(/^mfp\.nutrition\.|\.v1$/g, ''))));
    expect([...types]).toEqual(
      expect.arrayContaining(['FoodDeleted', 'RecipeDeleted', 'DiaryEntryDeleted', 'DailyFoodSet', 'FavoriteItemSet', 'WeeklyMenuApproved', 'WeeklyMenuDiscarded', 'ShoppingListUpdated', 'MacroTargetsSet']),
    );
    const alone = await pipeAlone(commits);
    expect(alone.records.size).toBeGreaterThan(10);

    for (let run = 1; run <= RUNS; run += 1) {
      const random = seeded(run);
      const { project, moveTo, state } = consumer();
      const early: CloudEvent[] = [];
      const late: CloudEvent[] = [];
      for (const commit of commits) {
        moveTo(commit);
        late.push(...commit.events);
        early.push(...commit.events.filter(() => random() > 0.2));
        while (early.length > 0 && random() < 0.6) await project(early.splice(Math.floor(random() * early.length), 1)[0] as CloudEvent);
        while (late.length > 0 && random() < 0.4) await project(late.shift() as CloudEvent);
      }
      for (const event of late) {
        if (early.length > 0) await project(early.pop() as CloudEvent);
        await project(event);
      }
      expect(state(), `run ${run}`).toEqual(alone);
    }
  });

  it('what the person has just changed is there with the first delivery, and the Pipe then changes nothing', async () => {
    const commits = await history();
    const { project, moveTo, state } = consumer();
    for (const commit of commits) {
      moveTo(commit);
      for (const event of commit.events) await project(event);
      const first = state();
      const again = await Promise.all(commit.events.map((event) => project(event)));
      expect(state()).toEqual(first);
      expect(again.filter((outcome) => outcome === 'applied')).toEqual(commit.events.some(({ type }) => type.includes('.FoodDeleted.')) ? ['applied'] : []);
    }
  });
});
