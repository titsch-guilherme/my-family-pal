// HTTP adapter of RecipesGateway: servico-alimentacao (slug nutrition) over @mfp/web-networking; the user's family,
// role and name come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers).

import { nutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { uiLocale } from '@mfp/web-navigation';
import { command, isHttpError, query, readMyContext, readYourWritesOf, versionsParam, type HttpClient } from '@mfp/web-networking';
import { withTimeZone } from './nutrition-http-client.ts';
import type { AppRecipeDetail, AppRecipeSummary, FoodDetail, MemberRestrictions, RecipeDetail, RecipesContext, RecipeSummary } from '../../domain/recipe.ts';
import { RecipesError, type Call, type RecipesGateway } from '../../domain/recipes-gateway.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly memberId: string; readonly kind: string; readonly role: string | null } | null;
}

export function createHttpRecipesGateway(client: HttpClient): RecipesGateway {
  const http = withTimeZone(client);
  /** What this session wrote, shared with every module of the same API client: the Home waits for it (ADR-0078, DEC-900). */
  const versions = readYourWritesOf(client, 'nutrition');
  const familyVersions = readYourWritesOf(client);
  const signal = (call?: Call) => (call?.signal ? { signal: call.signal } : {});
  const plain = <T>(service: 'nutrition' | 'family', name: string, params: Record<string, string>, call?: Call) => query<T>(http, { service, name, params, ...signal(call) });
  /** A read of nutrition waits for the documents of the kinds it reads that this session wrote (ADR-0078, DEC-900). */
  const get = <T>(service: 'nutrition' | 'family', name: string, params: Record<string, string>, call?: Call): Promise<T> => {
    if (service !== 'nutrition') return plain<T>(service, name, params, call);
    const kinds: ReadonlyArray<string> = nutritionReadScope(name).kinds;
    return versions.readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
      (pending) => plain<T>(service, name, pending.length > 0 ? { ...params, versions: versionsParam(pending) } : params, call),
      call?.signal,
    );
  };
  const send = async <T = Record<string, unknown>>(name: string, body: object): Promise<T> => {
    try {
      const accepted = await command<T>(http, { service: 'nutrition', name, body });
      versions.record(accepted.versions);
      return (accepted.result ?? {}) as T;
    } catch (error) {
      const code = isHttpError(error) ? (error.problem?.code as string | undefined) : undefined;
      throw code ? new RecipesError(code) : error;
    }
  };
  const defined = (params: Record<string, string | undefined>) => Object.fromEntries(Object.entries(params).filter((e): e is [string, string] => !!e[1]));
  /** The list shows every recipe, and the service answers 50 at a time. */
  const everyPage = async <T>(name: string, params: Record<string, string | undefined>, call?: Call): Promise<T[]> => {
    const items: T[] = [];
    let cursor: string | undefined;
    do {
      const page = await get<{ items: T[]; nextCursor: string | null }>('nutrition', name, defined({ ...params, cursor }), call);
      items.push(...page.items);
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
    return items;
  };

  return {
    async getContext(call) {
      const me = await readMyContext<MyContext>(client, call?.signal);
      if (!me.family) return null;
      const { familyId, memberId, kind, role } = me.family;
      let displayName = '';
      try {
        const page = await familyVersions.read(
          familyId,
          (minVersion) => get<{ items: Array<{ memberId: string; displayName: string }> }>('family', 'ListFamilyMembers', { familyId, limit: '100', ...(minVersion === undefined ? {} : { minVersion: String(minVersion) }) }, call),
          call?.signal,
        );
        displayName = page.items.find((m) => m.memberId === memberId)?.displayName ?? '';
      } catch {
        // The name only decorates the restriction warning.
      }
      const context: RecipesContext = { familyId, memberId, displayName, canEdit: kind !== 'dependent' && role !== null };
      return context;
    },
    searchRecipes: async (familyId, params, call) => ({ items: await everyPage<RecipeSummary>('SearchRecipes', { familyId, text: params.text, meal: params.meal }, call) }),
    getRecipe: (familyId, recipeId, call) => get<RecipeDetail>('nutrition', 'GetRecipe', { familyId, recipeId }, call),
    searchAppRecipes: async (familyId, params, call) => ({ items: await everyPage<AppRecipeSummary>('SearchBaseRecipes', { familyId, text: params.text, locale: uiLocale() }, call) }),
    getAppRecipe: (familyId, baseRecipeId, call) => get<AppRecipeDetail>('nutrition', 'GetBaseRecipe', { familyId, baseRecipeId, locale: uiLocale() }, call),
    addAppRecipeToFamily: (familyId, baseRecipeId) => send<{ recipeId: string }>('AddRecipeToFamily', { familyId, baseRecipeId, locale: uiLocale() }),
    createRecipe: (familyId, input) => send<{ recipeId: string }>('CreateRecipe', { familyId, ...input, locale: uiLocale() }),
    updateRecipe: async (familyId, recipeId, changes) => void (await send('UpdateRecipe', { familyId, recipeId, ...changes, locale: uiLocale() })),
    deleteRecipe: async (familyId, recipeId) => void (await send('DeleteRecipe', { familyId, recipeId })),
    searchFoods: (familyId, text, call) => get('nutrition', 'SearchFoods', { familyId, text, locale: uiLocale() }, call),
    lookupFoodByBarcode: (familyId, barcode, call) => get<{ foodId: string | null; canCreate: boolean }>('nutrition', 'LookupFoodByBarcode', { familyId, barcode }, call),
    getFood: (familyId, foodId, call) => get<FoodDetail>('nutrition', 'GetFood', { familyId, foodId, locale: uiLocale() }, call),
    async listFavoriteRecipes(familyId, memberId, call) {
      const page = await get<{ favorites: Array<{ itemKind: string; itemId: string }> }>('nutrition', 'ListRecentAndFavoriteItems', { familyId, memberId }, call);
      return page.favorites.filter((f) => f.itemKind === 'recipe').map((f) => f.itemId);
    },
    setFavoriteRecipe: async (familyId, memberId, recipeId, favorite) => void (await send('SetFavoriteItem', { familyId, memberId, itemKind: 'recipe', itemId: recipeId, favorite })),
    getDietaryRestrictions: (familyId, memberId, call) => get<MemberRestrictions>('nutrition', 'GetDietaryRestrictions', { familyId, memberId }, call),
  };
}
