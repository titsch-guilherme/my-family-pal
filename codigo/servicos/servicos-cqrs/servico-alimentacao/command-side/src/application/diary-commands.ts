// Commands of the food diary (capability diario-alimentar; contracts CMD-LogFood, -UpdateDiaryEntry,
// -DeleteDiaryEntry, -CopyDiaryMeal, -SetFavoriteItem, -LogPlannedMeal).

import type { CommandOutput } from '@mfp/service-kit';
import { DomainError, NotFoundError } from '@mfp/service-kit/errors';
import { assertNotFuture } from '../domain/dates.ts';
import { localDateOf } from '../domain/local-date.ts';
import {
  ITEMS_MAX,
  assertMeal,
  copyEntry,
  dayPrefix,
  entryKey,
  foodEntry,
  plannedEntry,
  quickEntry,
  recipeEntry,
  restrictionWarnings,
  updateEntry,
  type DiaryEntry,
  type Meal,
  type RecipeSnapshot,
} from '../domain/diary.ts';
import { event, type DomainEvent } from '../domain/events.ts';
import { named, type BaseFood, type FamilyFood, type Locale, type Macros } from '../domain/food.ts';
import { favoriteKey, isMemberFavoriteOf, type MemberRestrictions } from '../domain/member-data.ts';
import { memberDish, memberServing, mondayOf, type WeeklyMenu } from '../domain/menu.ts';
import type { BaseCatalog, Delete, Put, StoredRecord } from '../ports/write-store.ts';
import { memberAccess, run, type CommandEnvelope, type RunDeps } from './run.ts';

export interface DiaryDeps extends RunDeps {
  readonly baseCatalog: BaseCatalog<BaseFood>;
}

export interface LogItem {
  readonly kind: 'food' | 'recipe' | 'quick';
  readonly foodId?: string;
  readonly recipeId?: string;
  readonly measureId?: string;
  readonly quantity?: number;
  readonly quickName?: string;
  readonly quick?: Macros;
}

export interface LogFoodBody {
  readonly familyId: string;
  readonly memberId: string;
  readonly date: string;
  readonly meal: string;
  readonly items: ReadonlyArray<LogItem>;
  /** Language of the app (DEC-347): entries of base items keep the name in it. */
  readonly locale?: Locale;
}

export interface UpdateDiaryEntryBody {
  readonly familyId: string;
  readonly entryId: string;
  readonly meal?: string;
  readonly measureId?: string;
  readonly quantity?: number;
}

export interface LogPlannedMealBody {
  readonly familyId: string;
  readonly memberId: string;
  readonly date: string;
  readonly meal: string;
  readonly servings?: number;
  /** "Trocar" (RN-ALI-DIARIO-020): the food or recipe the member ate in place of the planned one. */
  readonly replacement?: {
    readonly kind: 'food' | 'recipe';
    readonly foodId?: string;
    readonly recipeId?: string;
    readonly measureId?: string;
    readonly quantity: number;
  };
  /** Language of the app (DEC-347): a food in place of the planned one keeps its name in it. */
  readonly locale?: Locale;
}

export interface EntryRef {
  readonly familyId: string;
  readonly entryId: string;
}

export interface CopyDiaryMealBody {
  readonly familyId: string;
  readonly memberId: string;
  readonly fromDate: string;
  readonly fromMeal: string;
  readonly toDate: string;
  readonly toMeal: string;
}

export interface SetFavoriteItemBody {
  readonly familyId: string;
  readonly memberId: string;
  readonly itemKind: 'food' | 'recipe';
  readonly itemId: string;
  readonly favorite: boolean;
}

/** Record of a recipe as the recipe commands keep it; the diary reads only the snapshot of one serving. */
export interface StoredRecipe extends RecipeSnapshot {
  readonly familyId: string;
}

const putEntry = (entry: DiaryEntry, expectedVersion: number): Put[] => [
  { record: { familyId: entry.familyId, kind: 'entry', id: entryKey(entry.memberId, entry.date, entry.entryId), version: entry.version, data: entry }, expectedVersion },
  ...(expectedVersion === 0
    ? [{ record: { familyId: entry.familyId, kind: 'entryref' as const, id: entry.entryId, version: 1, data: { memberId: entry.memberId, date: entry.date } }, expectedVersion: 0 }]
    : []),
];

export function diaryCommands(deps: DiaryDeps) {
  const now = () => deps.clock.now();
  const nextId = () => deps.ids.next();

  const loadFood = async (familyId: string, foodId: string): Promise<(FamilyFood | BaseFood) | undefined> => {
    const family = await deps.store.get<FamilyFood>(familyId, 'food', foodId);
    if (family) return family.data;
    const base = await deps.baseCatalog.get(foodId);
    return base?.active ? base : undefined;
  };

  const loadRecipe = async (familyId: string, recipeId: string): Promise<StoredRecipe> => {
    const found = await deps.store.get<StoredRecipe>(familyId, 'recipe', recipeId);
    if (!found) throw new NotFoundError('Recipe not found in the family.', 'recipe-not-found');
    return found.data;
  };

  const restrictionsOf = async (familyId: string, memberId: string) =>
    (await deps.store.get<MemberRestrictions>(familyId, 'restrictions', memberId))?.data;

  /** The entry the commands with only an entry id point to; 404 for an unknown or deleted entry. */
  const loadEntry = async (ref: EntryRef): Promise<StoredRecord<DiaryEntry>> => {
    const pointer = await deps.store.get<{ memberId: string; date: string }>(ref.familyId, 'entryref', ref.entryId);
    const found = pointer && (await deps.store.get<DiaryEntry>(ref.familyId, 'entry', entryKey(pointer.data.memberId, pointer.data.date, ref.entryId)));
    if (!found) throw new NotFoundError('Diary entry not found.', 'entry-not-found');
    return found;
  };

  const logged = (familyId: string, memberId: string, date: string, meal: Meal, entryIds: string[]): DomainEvent =>
    event('DiaryEntriesLogged', { eventId: nextId(), kind: 'entry', aggregateId: `${memberId}#${date}`, familyId, now: now(), data: { memberId, date, meal, entryIds } });

  return {
    /** CMD-LogFood (RF-ALI-DIARIO-003, -005, -007, -015, -017): one entry per item, values frozen, warnings never block. */
    logFood: (env: CommandEnvelope, body: LogFoodBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        assertNotFuture(body.date, localDateOf(now(), env.timeZone));
        const meal = assertMeal(body.meal);
        if (body.items.length === 0 || body.items.length > ITEMS_MAX) throw new DomainError('invalid-items', `Record 1 to ${ITEMS_MAX} items at a time.`);
        const restrictions = await restrictionsOf(body.familyId, target.memberId);
        const entries: DiaryEntry[] = [];
        for (const item of body.items) {
          const ctx = { entryId: nextId(), familyId: body.familyId, memberId: target.memberId, date: body.date, meal, recordedBy: actor.memberId, now: now() };
          if (item.kind === 'food') {
            const food = item.foodId ? await loadFood(body.familyId, item.foodId) : undefined;
            if (!food) throw new NotFoundError('Food not found in the catalog.', 'food-not-found');
            entries.push(foodEntry(ctx, named(food, body.locale), item));
          } else if (item.kind === 'recipe') {
            if (!item.recipeId) throw new NotFoundError('Recipe not found in the family.', 'recipe-not-found');
            entries.push(recipeEntry(ctx, await loadRecipe(body.familyId, item.recipeId), item.quantity));
          } else {
            entries.push(quickEntry(ctx, item));
          }
        }
        const warnings = [...new Set(entries.flatMap((e) => restrictionWarnings(e, restrictions)))];
        const entryIds = entries.map((e) => e.entryId);
        return {
          puts: entries.flatMap((e) => putEntry(e, 0)),
          events: [logged(body.familyId, target.memberId, body.date, meal, entryIds)],
          aggregateId: `${target.memberId}#${body.date}`,
          result: { entryIds, warnings },
        };
      }),

    /** CMD-UpdateDiaryEntry (RF-ALI-DIARIO-008). */
    updateDiaryEntry: (env: CommandEnvelope, body: UpdateDiaryEntryBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const found = await loadEntry(body);
        await memberAccess(deps, env.actor, body.familyId, found.data.memberId);
        const entry = updateEntry(found.data, body, now());
        const { memberId, date } = entry;
        return {
          puts: putEntry(entry, found.version),
          events: [event('DiaryEntryUpdated', { eventId: nextId(), kind: 'entry', aggregateId: `${memberId}#${date}`, familyId: body.familyId, now: now(), data: { memberId, date, entryId: entry.entryId } })],
          aggregateId: `${memberId}#${date}`,
        };
      }),

    /** CMD-DeleteDiaryEntry (RF-ALI-DIARIO-008): the screen undoes it by recording the same item again. */
    deleteDiaryEntry: (env: CommandEnvelope, body: EntryRef): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const found = await loadEntry(body);
        const { memberId, date, entryId } = found.data;
        await memberAccess(deps, env.actor, body.familyId, memberId);
        const deletes: Delete[] = [
          { familyId: body.familyId, kind: 'entry', id: entryKey(memberId, date, entryId), expectedVersion: found.version },
          { familyId: body.familyId, kind: 'entryref', id: entryId, expectedVersion: 1 },
        ];
        return {
          deletes,
          events: [event('DiaryEntryDeleted', { eventId: nextId(), kind: 'entry', aggregateId: `${memberId}#${date}`, familyId: body.familyId, now: now(), data: { memberId, date, entryId } })],
          aggregateId: `${memberId}#${date}`,
        };
      }),

    /** CMD-CopyDiaryMeal (RF-ALI-DIARIO-010, RN-ALI-DIARIO-010): adds to what the target meal already has. */
    copyDiaryMeal: (env: CommandEnvelope, body: CopyDiaryMealBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        const fromMeal = assertMeal(body.fromMeal);
        const toMeal = assertMeal(body.toMeal);
        assertNotFuture(body.fromDate, localDateOf(now(), env.timeZone));
        assertNotFuture(body.toDate, localDateOf(now(), env.timeZone));
        const source = (await deps.store.list<DiaryEntry>(body.familyId, 'entry', dayPrefix(target.memberId, body.fromDate)))
          .map((r) => r.data)
          .filter((e) => e.meal === fromMeal)
          .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt) || a.entryId.localeCompare(b.entryId));
        if (source.length === 0) throw new DomainError('nothing-to-copy', 'That meal has no entries.');
        if (source.length > ITEMS_MAX) throw new DomainError('invalid-items', `Copy up to ${ITEMS_MAX} items at a time.`);
        const copies = source.map((e) =>
          copyEntry(e, { entryId: nextId(), familyId: body.familyId, memberId: target.memberId, date: body.toDate, meal: toMeal, recordedBy: actor.memberId, now: now() }),
        );
        const entryIds = copies.map((e) => e.entryId);
        return {
          puts: copies.flatMap((e) => putEntry(e, 0)),
          events: [logged(body.familyId, target.memberId, body.toDate, toMeal, entryIds)],
          aggregateId: `${target.memberId}#${body.toDate}`,
          result: { entryIds },
        };
      }),

    /**
     * CMD-LogPlannedMeal (RF-ALI-DIARIO-006, RN-ALI-DIARIO-007): the meal of the menu becomes an entry of the member,
     * with the dish copied in the menu and his serving there (1 when he has no target), marked "from the menu". With a
     * `replacement` (RN-ALI-DIARIO-020) the entry is that food or recipe, still linked to the menu meal.
     */
    logPlannedMeal: (env: CommandEnvelope, body: LogPlannedMealBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { actor, target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        assertNotFuture(body.date, localDateOf(now(), env.timeZone));
        const meal = assertMeal(body.meal);
        const menu = await deps.store.get<WeeklyMenu>(body.familyId, 'menu', mondayOf(body.date));
        const planned = menu?.data.meals.find((m) => m.date === body.date && m.meal === meal);
        if (!menu || !planned) throw new NotFoundError('The menu has no such meal.', 'planned-meal-not-found');
        const ctx = { entryId: nextId(), familyId: body.familyId, memberId: target.memberId, date: body.date, meal, recordedBy: actor.memberId, now: now() };
        const menuRef = { menuId: menu.data.menuId, meal };
        const swap = body.replacement;
        let entry: DiaryEntry;
        if (swap?.kind === 'food') {
          const food = swap.foodId ? await loadFood(body.familyId, swap.foodId) : undefined;
          if (!food) throw new NotFoundError('Food not found in the catalog.', 'food-not-found');
          entry = { ...foodEntry(ctx, named(food, body.locale), swap), menuRef };
        } else if (swap?.kind === 'recipe') {
          if (!swap.recipeId) throw new NotFoundError('Recipe not found in the family.', 'recipe-not-found');
          entry = recipeEntry(ctx, await loadRecipe(body.familyId, swap.recipeId), swap.quantity, menuRef);
        } else {
          entry = plannedEntry(ctx, memberDish(planned, target.memberId), body.servings ?? memberServing(planned, target.memberId), menuRef);
        }
        return {
          puts: putEntry(entry, 0),
          events: [logged(body.familyId, target.memberId, body.date, meal, [entry.entryId])],
          aggregateId: `${target.memberId}#${body.date}`,
          result: { entryIds: [entry.entryId] },
        };
      }),

    /** CMD-SetFavoriteItem (RF-ALI-DIARIO-009): favorites belong to the family (DEC-1563) and take foods and recipes. */
    setFavoriteItem: (env: CommandEnvelope, body: SetFavoriteItemBody): Promise<CommandOutput> =>
      run(deps, env, async () => {
        const { target } = await memberAccess(deps, env.actor, body.familyId, body.memberId);
        if (body.itemKind === 'food' && !(await loadFood(body.familyId, body.itemId))) throw new NotFoundError('Food not found in the catalog.', 'food-not-found');
        if (body.itemKind === 'recipe') await loadRecipe(body.familyId, body.itemId);
        const id = favoriteKey(body.itemKind, body.itemId);
        const current = await deps.store.get<{ favorite: boolean }>(body.familyId, 'favorite', id);
        const marked = current
          ? current.data.favorite
          : (await deps.store.list<{ favorite: boolean }>(body.familyId, 'favorite')).some((r) => r.data.favorite && isMemberFavoriteOf(r.id, body.itemKind, body.itemId));
        const ev = event('FavoriteItemSet', {
          eventId: nextId(),
          kind: 'favorite',
          aggregateId: target.memberId,
          familyId: body.familyId,
          now: now(),
          data: { memberId: target.memberId, itemKind: body.itemKind, itemId: body.itemId, favorite: body.favorite },
        });
        if (body.favorite === marked) return { events: [], aggregateId: target.memberId };
        // Unmarking keeps the record with `favorite: false` and a new version (versions only grow, see MemberTargets).
        const version = (current?.version ?? 0) + 1;
        const data = { scope: 'family', memberId: target.memberId, itemKind: body.itemKind, itemId: body.itemId, favorite: body.favorite, at: now().toISOString() };
        return {
          puts: [{ record: { familyId: body.familyId, kind: 'favorite', id, version, data }, expectedVersion: current?.version ?? 0 }],
          events: [ev],
          aggregateId: target.memberId,
        };
      }),
  };
}

export type DiaryCommands = ReturnType<typeof diaryCommands>;
