// Queries on each member's data: the food diary (QRY-GetFoodDiary, QRY-ListRecentAndFavoriteItems), targets
// (QRY-GetMemberMacroTargets) and restrictions (QRY-GetDietaryRestrictions). Who reads what follows the module's
// permission table on the family directory the projector keeps (DEC-070 item 5): self, any adult, a dependent only
// himself (RN-ALI-DIARIO-008, RN-ALI-MACRO-003).

import type { Actor } from '@mfp/service-kit';
import { DomainError, ForbiddenError } from '@mfp/service-kit/errors';
import { actingMember, assertMemberAccess } from '../domain/access.ts';
import { addDays, isDate } from '../domain/dates.ts';
import { localDateOf } from '../domain/local-date.ts';
import {
  byRecordedAt,
  dayNutrients,
  effectiveKcal,
  entryView,
  mealSummaries,
  sumMacros,
  type DailyFoodsRecord,
  type DiaryEntryRecord,
  type FavoriteRecord,
  type MemberTargetsRecord,
  type RestrictionsRecord,
  type TargetsVersionRecord,
} from '../domain/diary-view.ts';
import { defaultMeasureOf, nameIn, scale, type FamilyFoodView, type FoodValues, type Locale } from '../domain/food-view.ts';
import type { BaseCatalogSource, ReadModel } from '../ports/read-model.ts';
import { dishKind, mondayOf, type MenuRecord } from './menu-queries.ts';
import { staleness } from './suggested-queries.ts';

export interface MemberQuery {
  readonly actor: Actor;
  readonly familyId: string;
  readonly memberId: string;
  /** Client's IANA time zone (DEC-333): "today" for the diary. */
  readonly timeZone?: string | undefined;
}

export interface DiaryQuery extends MemberQuery {
  readonly date: string;
}

export interface ItemsQuery extends MemberQuery {
  /** Language of the app (DEC-347): favorites of the base catalog are named in it. */
  readonly locale?: Locale | undefined;
}

export interface TargetsQuery extends MemberQuery {
  readonly includeHistory?: boolean | undefined;
  /** Language of the app (DEC-347): daily foods of the base catalog are named in it. */
  readonly locale?: Locale | undefined;
}

export interface Clock {
  now(): Date;
}

/** RN-ALI-DIARIO-009: recents of the last 30 days, up to 20 distinct items. */
export const RECENT_DAYS = 30;
export const RECENT_MAX = 20;

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

export function createMemberQueries(views: ReadModel, base: BaseCatalogSource, clock: Clock) {
  const access = async (q: MemberQuery) => {
    if (q.actor.type !== 'user' && q.actor.type !== 'assistant') throw new ForbiddenError('Only a family member can do this.', 'user-required');
    const stored = await views.getDirectory(q.familyId);
    const actor = actingMember(stored?.directory, q.actor.userId);
    return assertMemberAccess(stored!.directory, actor, q.memberId);
  };

  const dayEntries = (familyId: string, memberId: string, date: string) =>
    views.listRecords<DiaryEntryRecord>(familyId, 'entry', `${memberId}#${date}#`).then((list) => [...list].sort(byRecordedAt));

  const food = async (familyId: string, foodId: string): Promise<FoodValues | undefined> =>
    (await views.getFamilyFood(familyId, foodId)) ?? (await base.get(foodId));

  /** Values of one default measure of a food (the favorites list line), as the search shows it. */
  const foodLine = (f: FoodValues | FamilyFoodView, locale: Locale | undefined) => {
    const measure = defaultMeasureOf(f);
    const amount = measure?.baseAmount ?? 100;
    const k = amount / 100;
    return {
      name: nameIn(f, locale),
      values: { kcal: round1(f.per100.kcal * k), proteinG: round1(f.per100.proteinG * k), carbsG: round1(f.per100.carbsG * k), fatG: round1(f.per100.fatG * k) },
      verified: f.verified,
      lastQuantity: 1,
      measureName: measure ? (measure.name ?? measure.kind) : f.state === 'liquid' ? 'milliliter' : 'gram',
      baseAmount: round2(amount),
      baseUnit: f.state === 'liquid' ? ('mL' as const) : ('g' as const),
      ...(Object.keys(f.nutrientsPer100).length > 0 ? { nutrients: Object.fromEntries(Object.entries(f.nutrientsPer100).map(([id, v]) => [id, round2(v * k)])) } : {}),
    };
  };

  /** The daily foods with the values the foods have now (RN-ALI-MACRO-017); a food the family deleted is left out. */
  const dailyFoods = async (familyId: string, memberId: string, locale: Locale | undefined) => {
    const record = await views.getRecord<DailyFoodsRecord>(familyId, 'dailyfoods', memberId);
    const found = await Promise.all((record?.items ?? []).map(async (item) => ({ item, current: await food(familyId, item.foodId) })));
    const items = found.flatMap(({ item, current }) => {
      if (!current) return [];
      const baseUnit = current.state === 'liquid' ? ('mL' as const) : ('g' as const);
      const own = current.measures.find((m) => m.measureId === item.measureId);
      const baseAmount = own ? round2(own.baseAmount * item.quantity) : item.baseAmount;
      const universal = baseUnit === 'mL' ? 'milliliter' : 'gram';
      // The food lost the measure: the amount stays, in grams or milliliters.
      const measured = own
        ? { measureId: own.measureId, measureName: own.name ?? own.kind, quantity: item.quantity }
        : item.ownMeasure
          ? { measureId: universal, measureName: universal, quantity: baseAmount }
          : { measureId: item.measureId, measureName: item.measureId, quantity: item.quantity };
      return [{ foodId: item.foodId, name: nameIn(current, locale), composite: 'composition' in current, ...measured, baseAmount, baseUnit, values: scale(current.per100, baseAmount) }];
    });
    return items.length > 0 ? { dailyFoods: { totals: sumMacros(items), items } } : {};
  };

  return {
    /** QRY-GetFoodDiary (RF-ALI-DIARIO-001, -002, -012, -013, -014, -016). */
    getFoodDiary: async (q: DiaryQuery) => {
      const target = await access(q);
      if (!isDate(q.date)) throw new DomainError('invalid-date', 'Invalid date.');
      const [entries, targetsRecord, restrictions, menu] = await Promise.all([
        dayEntries(q.familyId, target.memberId, q.date),
        views.getRecord<MemberTargetsRecord>(q.familyId, 'targets', target.memberId),
        views.getRecord<RestrictionsRecord>(q.familyId, 'restrictions', target.memberId),
        views.getRecord<MenuRecord>(q.familyId, 'menu', mondayOf(q.date)),
      ]);
      const targets = targetsRecord?.targets ?? null;
      const targetKcal = effectiveKcal(targets);
      // RN-ALI-DIARIO-005: a future day shows the plan, never records (`estimated`). The planned meals come on every day
      // the menu covers, so today can offer "Comi o planejado" (RF-ALI-DIARIO-006; DEC-104).
      const future = q.date > localDateOf(clock.now(), q.timeZone);
      const counted = future ? [] : entries;
      const { nutrients, partialNutrients } = dayNutrients(counted);
      // The late-night snack follows the family's menu settings (RN-ALI-CARDAPIO-003); without a menu it is off.
      const withLateSnack = menu?.includeLateSnack ?? false;
      const planned = (menu?.meals ?? []).filter((m) => m.date === q.date).map((m) => ({ m, portion: m.servings.find((s) => s.memberId === target.memberId)?.servings ?? 1 }));
      const plannedMeals = planned.map(({ m, portion }) => ({ meal: m.meal, recipeId: m.recipe.recipeId, recipeName: m.recipe.name, ...dishKind(m.recipe), portion, kcal: round1(portion * m.recipe.perServing.kcal) }));
      // On a future day the totals are the estimate of following the menu (RN-ALI-DIARIO-005).
      const totals = future
        ? sumMacros(planned.map(({ m, portion }) => ({ values: { kcal: portion * m.recipe.perServing.kcal, proteinG: portion * m.recipe.perServing.proteinG, carbsG: portion * m.recipe.perServing.carbsG, fatG: portion * m.recipe.perServing.fatG } })))
        : sumMacros(counted);
      return {
        date: q.date,
        entries: counted.map((e) => entryView(e, restrictions)),
        totals,
        targets,
        remainingKcal: targetKcal === null ? null : Math.round(targetKcal - totals.kcal),
        meals: mealSummaries(counted, targetKcal, withLateSnack),
        nutrients,
        partialNutrients,
        estimated: future,
        plannedMeals,
      };
    },

    /** QRY-ListRecentAndFavoriteItems (RF-ALI-DIARIO-009, RN-ALI-DIARIO-009). */
    listRecentAndFavoriteItems: async (q: ItemsQuery) => {
      const target = await access(q);
      const today = localDateOf(clock.now(), q.timeZone);
      const days = Array.from({ length: RECENT_DAYS + 1 }, (_, i) => addDays(today, -i));
      const perDay = await Promise.all(days.map((d) => dayEntries(q.familyId, target.memberId, d)));
      const latestFirst = perDay.flat().filter((e) => e.kind !== 'quick' && e.sourceId !== null).sort((a, b) => byRecordedAt(b, a));
      const seen = new Set<string>();
      const recent = [];
      for (const e of latestFirst) {
        const itemKind = e.kind === 'food' ? ('food' as const) : ('recipe' as const);
        const key = `${itemKind}#${e.sourceId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const current = itemKind === 'food' ? await food(q.familyId, e.sourceId as string) : undefined;
        recent.push({
          itemKind,
          itemId: e.sourceId as string,
          name: e.name,
          ...(e.quantity !== null ? { lastQuantity: e.quantity } : {}),
          ...(e.measureId !== null ? { lastMeasureId: e.measureId } : {}),
          values: e.values,
          ...(current ? { verified: current.verified } : {}),
          ...(e.measureName !== null ? { measureName: e.measureName } : {}),
          ...(e.baseAmount !== null ? { baseAmount: e.baseAmount } : {}),
          ...(e.baseUnit !== null ? { baseUnit: e.baseUnit } : {}),
          ...(Object.keys(e.nutrients).length > 0 ? { nutrients: e.nutrients } : {}),
        });
        if (recent.length === RECENT_MAX) break;
      }
      const marked = (await views.listRecords<FavoriteRecord>(q.familyId, 'favorite', `${target.memberId}#`)).filter((f) => f.favorite).sort((a, b) => b.at.localeCompare(a.at));
      const favorites = [];
      for (const f of marked) {
        if (f.itemKind === 'food') {
          const current = await food(q.familyId, f.itemId);
          if (current) favorites.push({ itemKind: 'food' as const, itemId: f.itemId, ...foodLine(current, q.locale) });
        } else {
          const recipe = await views.getRecord<{ name: string; perServing: DiaryEntryRecord['values'] }>(q.familyId, 'recipe', f.itemId);
          if (recipe) favorites.push({ itemKind: 'recipe' as const, itemId: f.itemId, name: recipe.name, values: recipe.perServing, lastQuantity: 1, measureName: 'serving' });
        }
      }
      return { recent, favorites };
    },

    /** QRY-GetMemberMacroTargets (RF-ALI-MACRO-003, -007, -008, -013). */
    getMemberMacroTargets: async (q: TargetsQuery) => {
      const target = await access(q);
      const current = await views.getRecord<MemberTargetsRecord>(q.familyId, 'targets', target.memberId);
      // The suggestion goes stale when the weight moves (RF-ALI-MACRO-012, RN-ALI-MACRO-016): the weights arrive with
      // the health events (DEC-744).
      const health = current?.targets?.origin === 'suggested' ? (await views.getHealth(q.familyId, target.memberId))?.health : undefined;
      const result = { targets: current?.targets ?? null, ...staleness(current?.targets ?? null, current?.changedAt, health), ...(current?.targets ? await dailyFoods(q.familyId, target.memberId, q.locale) : {}) };
      if (!q.includeHistory) return result;
      const versions = await views.listRecords<TargetsVersionRecord>(q.familyId, 'targetsversion', `${target.memberId}#`);
      // Removals stay in the write model; the contract's history lists the targets that were in force.
      const history = versions
        .filter((v): v is TargetsVersionRecord & { targets: NonNullable<TargetsVersionRecord['targets']> } => v.targets !== null)
        .sort((a, b) => b.changedAt.localeCompare(a.changedAt))
        .slice(0, 100)
        .map((v) => ({ targets: v.targets, changedBy: v.changedBy, changedAt: v.changedAt }));
      return { ...result, history };
    },

    /** QRY-GetDietaryRestrictions (RF-ALI-RESTRICAO-001, -002, -003). */
    getDietaryRestrictions: async (q: MemberQuery) => {
      const target = await access(q);
      const current = await views.getRecord<RestrictionsRecord>(q.familyId, 'restrictions', target.memberId);
      return { diet: current?.diet ?? null, restrictions: [...(current?.restrictions ?? [])], excludedAllergens: [...(current?.excludedAllergens ?? [])] };
    },
  };
}

export type MemberQueries = ReturnType<typeof createMemberQueries>;
