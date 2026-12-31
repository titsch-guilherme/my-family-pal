// HTTP adapter of FoodsGateway: servico-alimentacao (slug nutrition) over @mfp/web-networking; the user's family and
// role come from the identity service (QRY-GetMyContext), as the account module reads them.

import { nutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { uiLocale } from '@mfp/web-navigation';
import { command, isHttpError, query, readMyContext, readYourWritesOf, versionsParam, type HttpClient } from '@mfp/web-networking';
import { withTimeZone } from './nutrition-http-client.ts';
import type { DietaryRestrictions, FoodDiary, MemberTargets, RecentAndFavorites, RecipeHit, Suggestion } from '../../domain/diary.ts';
import type { FoodDetail, FoodPage, FoodsContext } from '../../domain/food.ts';
import { FoodsError, type Call, type FoodsGateway } from '../../domain/foods-gateway.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly memberId: string; readonly kind: string; readonly role: string | null } | null;
}

interface MemberItem {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly status?: string;
  readonly userId?: string;
}

export function createHttpFoodsGateway(client: HttpClient): FoodsGateway {
  const http = withTimeZone(client);
  /** What this session wrote, shared with every module of the same API client: the Home waits for it (ADR-0078, DEC-900). */
  const versions = readYourWritesOf(client, 'nutrition');
  const otherVersions = readYourWritesOf(client);
  const signal = (call?: Call) => (call?.signal ? { signal: call.signal } : {});
  const plain = <T>(service: 'nutrition' | 'family' | 'health', name: string, params: Record<string, string>, call?: Call) => query<T>(http, { service, name, params, ...signal(call) });
  /** A read of nutrition waits for the documents of the kinds it reads that this session wrote (ADR-0078, DEC-900). */
  const get = <T>(service: 'nutrition' | 'family' | 'health', name: string, params: Record<string, string>, call?: Call): Promise<T> => {
    if (service !== 'nutrition') return plain<T>(service, name, params, call);
    const kinds: ReadonlyArray<string> = nutritionReadScope(name).kinds;
    return versions.readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
      (pending) => plain<T>(service, name, pending.length > 0 ? { ...params, versions: versionsParam(pending) } : params, call),
      call?.signal,
    );
  };
  const send = async <T = Record<string, unknown>>(name: string, body: object, service: 'nutrition' | 'health' = 'nutrition'): Promise<T> => {
    try {
      const accepted = await command<T>(http, { service, name, body });
      (service === 'nutrition' ? versions : otherVersions).record(accepted.versions);
      return (accepted.result ?? {}) as T;
    } catch (error) {
      const problem = isHttpError(error) ? error.problem : undefined;
      const code = problem?.code as string | undefined;
      const details = Array.isArray(problem?.errors) ? (problem.errors as Array<{ detail?: unknown }>).map((e) => e.detail).filter((d): d is string => typeof d === 'string') : [];
      throw code ? new FoodsError(code, code, details) : error;
    }
  };

  /** The member list as last read, for the person in the family it was read for. */
  let lastList: { readonly of: string; readonly memberNames: FoodsContext['memberNames']; readonly members: NonNullable<FoodsContext['members']> } | undefined;

  return {
    async getContext(call) {
      const me = await readMyContext<MyContext>(client, call?.signal);
      if (!me.family) return null;
      const { familyId, memberId, kind, role } = me.family;
      let failed = false;
      try {
        const page = await otherVersions.read(
          familyId,
          (minVersion) => get<{ items: MemberItem[] }>('family', 'ListFamilyMembers', { familyId, limit: '100', ...(minVersion === undefined ? {} : { minVersion: String(minVersion) }) }, call),
          call?.signal,
        );
        const memberNames = Object.fromEntries(page.items.flatMap((m) => [[m.memberId, m.displayName], ...(m.userId ? [[m.userId, m.displayName]] : [])]));
        // A dependent opens only their own diary (DEC-101); an adult, every active member.
        const members = page.items
          .filter((m) => (m.status ?? 'active') === 'active' && (kind !== 'dependent' || m.memberId === memberId))
          .map((m) => ({ memberId: m.memberId, displayName: m.displayName, kind: m.kind }));
        lastList = { of: `${familyId}|${memberId}`, memberNames, members };
      } catch {
        // The last list read stands. Without one, `members` stays out: the person's own screens work without it, and the
        // ones of another member wait for it (`useDiaryParams`, DIV-2123).
        failed = true;
      }
      const list = lastList?.of === `${familyId}|${memberId}` ? lastList : undefined;
      const context: FoodsContext = { familyId, memberId, canEdit: kind !== 'dependent' && role !== null, memberNames: list?.memberNames ?? {}, ...(list ? { members: list.members, ...(failed ? { membersStale: true as const } : {}) } : {}) };
      return context;
    },
    // The names of base items come in the app language (ADR-0075 option D), as the exercises do.
    searchFoods: (familyId, params, call) =>
      get<FoodPage>('nutrition', 'SearchFoods', { familyId, ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')), locale: uiLocale() }, call),
    getFood: (familyId, foodId, call) => get<FoodDetail>('nutrition', 'GetFood', { familyId, foodId, locale: uiLocale() }, call),
    lookupFoodByBarcode: (familyId, barcode, call) => get<{ foodId: string | null; canCreate: boolean }>('nutrition', 'LookupFoodByBarcode', { familyId, barcode }, call),
    createFood: (familyId, input) => send<{ foodId: string }>('CreateFood', { familyId, ...input }),
    createCompositeFood: (familyId, input) => send<{ foodId: string }>('CreateCompositeFood', { familyId, ...input, locale: uiLocale() }),
    updateCompositeFood: async (familyId, foodId, changes) => void (await send('UpdateCompositeFood', { familyId, foodId, ...changes, locale: uiLocale() })),
    addFoodToFamilyCatalog: (familyId, baseFoodId, defaultMeasure) =>
      send<{ foodId: string }>('AddFoodToFamilyCatalog', { familyId, baseFoodId, ...(defaultMeasure ? { defaultMeasure } : {}), locale: uiLocale() }),
    updateFood: async (familyId, foodId, changes) => void (await send('UpdateFood', { familyId, foodId, ...changes })),
    deleteFood: async (familyId, foodId) => void (await send('DeleteFood', { familyId, foodId })),
    addFoodMeasure: async (familyId, foodId, measure) => void (await send('AddFoodMeasure', { familyId, foodId, measure })),
    setFoodAllergens: async (familyId, foodId, allergens, notForDiets) =>
      void (await send('SetFoodAllergens', { familyId, foodId, allergens: [...allergens], notForDiets: [...notForDiets] })),
    setFoodMenuMeals: async (familyId, foodId, meals) => void (await send('SetFoodMenuMeals', { familyId, foodId, meals: [...meals] })),
    getFoodDiary: (familyId, memberId, date, call) => get<FoodDiary>('nutrition', 'GetFoodDiary', { familyId, memberId, date }, call),
    listRecentAndFavoriteItems: (familyId, memberId, call) => get<RecentAndFavorites>('nutrition', 'ListRecentAndFavoriteItems', { familyId, memberId, locale: uiLocale() }, call),
    logFood: async (familyId, input) => {
      const result = await send<{ entryIds?: string[]; warnings?: string[] }>('LogFood', { familyId, ...input, items: [...input.items], locale: uiLocale() });
      return { entryIds: result.entryIds ?? [], warnings: result.warnings ?? [] };
    },
    updateDiaryEntry: async (familyId, entryId, changes) => void (await send('UpdateDiaryEntry', { familyId, entryId, ...changes })),
    deleteDiaryEntry: async (familyId, entryId) => void (await send('DeleteDiaryEntry', { familyId, entryId })),
    logPlannedMeal: async (familyId, input) => {
      const result = await send<{ entryIds?: string[] }>('LogPlannedMeal', { familyId, ...input, locale: uiLocale() });
      return { entryIds: result.entryIds ?? [] };
    },
    copyDiaryMeal: async (familyId, input) => {
      const result = await send<{ entryIds?: string[] }>('CopyDiaryMeal', { familyId, ...input });
      return { entryIds: result.entryIds ?? [] };
    },
    setFavoriteItem: async (familyId, memberId, itemKind, itemId, favorite) => void (await send('SetFavoriteItem', { familyId, memberId, itemKind, itemId, favorite })),
    getMemberMacroTargets: (familyId, memberId, includeHistory, call) =>
      get<MemberTargets>('nutrition', 'GetMemberMacroTargets', { familyId, memberId, locale: uiLocale(), ...(includeHistory ? { includeHistory: 'true' } : {}) }, call),
    setDailyFood: async (familyId, memberId, foodId, amount) => void (await send('SetDailyFood', { familyId, memberId, foodId, amount })),
    setMemberMacroTargets: async (familyId, memberId, targets) => void (await send('SetMemberMacroTargets', { familyId, memberId, targets })),
    deleteMemberMacroTargets: async (familyId, memberId) => void (await send('DeleteMemberMacroTargets', { familyId, memberId })),
    calculateSuggestedMacroTargets: (familyId, memberId, params, call) =>
      get<Suggestion>('nutrition', 'CalculateSuggestedMacroTargets', { familyId, memberId, ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])) }, call),
    // The goal's saved name is read where the health area keeps it, its goal query (review of PR 352, option B).
    getActiveWeightGoalTitle: async (familyId, memberId, call) =>
      (await get<{ items: Array<{ type: string; title: string }> }>('health', 'ListGoals', { familyId, memberId, status: 'active' }, call)).items.find((g) => g.type === 'body_weight')?.title ?? null,
    // The health area keeps the weight, the weight goal and the profile (RN-ALI-MACRO-014, -015): "Usar esta meta"
    // writes there only what was missing, before the target, so the target's weight is the one in force (DEC-744).
    writeSuggestionHealth: async (familyId, memberId, writes, today) => {
      if (writes.profile && Object.keys(writes.profile).length > 0) await send('UpdateHealthProfile', { familyId, memberId, ...writes.profile }, 'health');
      if (writes.weightGoal) {
        await send('CreateGoal', { familyId, memberId, type: 'body_weight', measureId: 'body-weight', unit: 'kg', title: writes.weightGoal.title, initialValue: writes.weightGoal.initialKg, targetValue: writes.weightGoal.targetKg }, 'health');
      } else if (writes.weightKg !== undefined) {
        await send('RecordProgress', { familyId, memberId, measureId: 'body-weight', unit: 'kg', value: writes.weightKg, date: today }, 'health');
      }
    },
    searchRecipes: (familyId, text, call) => get<{ items: RecipeHit[] }>('nutrition', 'SearchRecipes', { familyId, text }, call),
    getRecipe: (familyId, recipeId, call) => get<RecipeHit>('nutrition', 'GetRecipe', { familyId, recipeId }, call),
    getDietaryRestrictions: (familyId, memberId, call) => get<DietaryRestrictions>('nutrition', 'GetDietaryRestrictions', { familyId, memberId }, call),
    setDietaryRestrictions: async (familyId, memberId, diet, restrictions) =>
      void (await send('SetDietaryRestrictions', { familyId, memberId, diet, restrictions: [...restrictions] })),
  };
}
