// HTTP adapter of MenuGateway: servico-alimentacao (slug nutrition) over @mfp/web-networking; the user's family,
// role and the members come from the identity service (QRY-GetMyContext, QRY-ListFamilyMembers).

import { nutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { uiLocale } from '@mfp/web-navigation';
import { command, isHttpError, query, readMyContext, readYourWritesOf, versionsParam, type HttpClient } from '@mfp/web-networking';
import { withTimeZone } from './nutrition-http-client.ts';
import type { DayPreview, MacroTargets, Member, MemberRestrictions, MenuContext, MenuGuide, RecipeInfo, WeeklyMenu } from '../../domain/menu.ts';
import { MenuError, type Call, type MenuGateway } from '../../domain/menu-gateway.ts';
import type { ShoppingList } from '../../domain/shopping.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly memberId: string; readonly kind: string; readonly role: string | null } | null;
}
interface MemberItem {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: 'adult' | 'dependent';
  readonly status?: string;
}
interface FoodDetail {
  readonly foodId: string;
  readonly name: string;
  readonly allergens?: ReadonlyArray<string>;
  readonly notForDiets?: ReadonlyArray<string>;
  readonly menuMeals?: RecipeInfo['meals'];
}
interface RecipeDetail {
  readonly recipeId: string;
  readonly name: string;
  readonly meals: RecipeInfo['meals'];
  readonly allergens: ReadonlyArray<string>;
  readonly notForDiets: ReadonlyArray<string>;
  readonly ingredients: ReadonlyArray<{ readonly name: string; readonly allergens?: ReadonlyArray<string> }>;
}

/** The refusal of the service by its code, or the error as it came. */
const refusal = (error: unknown): unknown => {
  const code = isHttpError(error) ? (error.problem?.code as string | undefined) : undefined;
  return code ? new MenuError(code) : error;
};

export function createHttpMenuGateway(client: HttpClient): MenuGateway {
  const http = withTimeZone(client);
  /** What this session wrote, shared with every module of the same API client: the Home waits for it (ADR-0078, DEC-900). */
  const versions = readYourWritesOf(client, 'nutrition');
  const familyVersions = readYourWritesOf(client);
  const signal = (call?: Call) => (call?.signal ? { signal: call.signal } : {});
  const plain = <T>(service: 'nutrition' | 'family', name: string, params: Record<string, string>, call?: Call) => query<T>(http, { service, name, params, ...signal(call) });
  /**
   * A read of nutrition waits for the documents of the kinds it reads that this session wrote (ADR-0078, DEC-900): the
   * week just generated shows on the read after "Gerar", not the empty week the projection still has.
   */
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
      throw refusal(error);
    }
  };

  return {
    async getContext(call) {
      const me = await readMyContext<MyContext>(client, call?.signal);
      if (!me.family) return null;
      const { familyId, memberId, kind, role } = me.family;
      let members: Member[] = [];
      try {
        const page = await familyVersions.read(
          familyId,
          (minVersion) => get<{ items: MemberItem[] }>('family', 'ListFamilyMembers', { familyId, limit: '100', ...(minVersion === undefined ? {} : { minVersion: String(minVersion) }) }, call),
          call?.signal,
        );
        members = page.items.filter((m) => (m.status ?? 'active') === 'active').map((m) => ({ memberId: m.memberId, displayName: m.displayName, kind: m.kind }));
      } catch {
        // Names decorate the servings and the coverage; the menu works without them.
      }
      const context: MenuContext = { familyId, memberId, canEdit: kind !== 'dependent' && role !== null, members };
      return context;
    },
    getWeeklyMenu: async (familyId, weekStart, call) => (await get<{ menu: WeeklyMenu | null }>('nutrition', 'GetWeeklyMenu', { familyId, weekStart }, call)).menu,
    generateMenu: (familyId, weekStart, options) =>
      send<{ menuId: string; warnings: string[] }>('GenerateWeeklyMenu', { familyId, weekStart, replaceExisting: options.replaceExisting, options: { includeLateSnack: options.includeLateSnack }, ...(options.choices ? { plan: { choices: options.choices, missing: 'empty' } } : {}), locale: uiLocale() }),
    updateMeal: async (familyId, menuId, input) => void (await send('UpdateMenuMeal', { familyId, menuId, ...input, ...(input.recipeId || input.items ? { locale: uiLocale() } : {}) })),
    approveMenu: async (familyId, menuId) => void (await send('ApproveWeeklyMenu', { familyId, menuId })),
    getSetupGuide: (familyId, call) => get<MenuGuide>('nutrition', 'GetMenuSetupGuide', { familyId }, call),
    dismissSetupGuide: async (familyId) => void (await send('DismissMenuSetupGuide', { familyId })),
    // Waits for what this session wrote: an item just checked never comes back unchecked, and "Ver lista" already shows
    // the menu approved a moment before (ADR-0078).
    getShoppingList: (familyId, call) => get<ShoppingList>('nutrition', 'GetShoppingList', { familyId }, call),
    prepareShoppingList: async (familyId) => void (await send('PrepareShoppingList', { familyId })),
    addShoppingItems: async (familyId, texts) => (await send<{ itemIds: string[] }>('AddShoppingItems', { familyId, texts })).itemIds,
    updateShoppingItem: async (familyId, itemId, change) => void (await send('UpdateShoppingItem', { familyId, itemId, ...change })),
    setShoppingItemsChecked: async (familyId, itemIds, checked) => void (await send('SetShoppingItemsChecked', { familyId, itemIds, checked })),
    removeShoppingItem: async (familyId, itemId) => void (await send('RemoveShoppingItem', { familyId, itemId })),
    clearCheckedShoppingItems: async (familyId) => (await send<{ itemIds: string[] }>('ClearCheckedShoppingItems', { familyId })).itemIds,
    restoreShoppingItems: async (familyId, itemIds) => void (await send('RestoreShoppingItems', { familyId, itemIds })),
    dismissWarnings: async (familyId, menuId, warnings) => void (await send('DismissMenuWarnings', { familyId, menuId, warnings: [...warnings] })),
    duplicateMeal: async (familyId, menuId, from, to) => void (await send('DuplicateMeal', { familyId, menuId, from, to })),
    clearDay: async (familyId, menuId, date) => void (await send('ClearMenuDay', { familyId, menuId, date })),
    discardMenu: async (familyId, menuId) => void (await send('DiscardWeeklyMenu', { familyId, menuId })),
    duplicateWeek: async (familyId, sourceWeekStart, targetWeekStart, replaceExisting) =>
      void (await send('DuplicateWeeklyMenu', { familyId, sourceWeekStart, targetWeekStart, replaceExisting })),
    // The only read by POST (ADR-0092): the choices of a week do not fit in the query string. It reads the write table, so
    // it needs no version of what this session wrote.
    previewDay: async (familyId, input, call) => {
      try {
        const answer = await http.request<DayPreview>({ method: 'POST', path: '/api/nutrition/v1/queries/PreviewMenuDay', body: { familyId, ...input, locale: uiLocale() }, ...signal(call) });
        return answer.data;
      } catch (error) {
        throw refusal(error);
      }
    },
    getTargets: async (familyId, memberId, call) => (await get<{ targets: MacroTargets | null }>('nutrition', 'GetMemberMacroTargets', { familyId, memberId }, call)).targets,
    async getRecipe(familyId, recipeId, call) {
      const r = await get<RecipeDetail>('nutrition', 'GetRecipe', { familyId, recipeId }, call);
      const allergenSources: Record<string, string[]> = {};
      for (const i of r.ingredients) for (const a of i.allergens ?? []) (allergenSources[a] ??= []).push(i.name);
      return { recipeId: r.recipeId, name: r.name, meals: r.meals, allergens: r.allergens, notForDiets: r.notForDiets, allergenSources };
    },
    async getFood(familyId, foodId, call) {
      const f = await get<FoodDetail>('nutrition', 'GetFood', { familyId, foodId }, call);
      return { recipeId: f.foodId, name: f.name, meals: f.menuMeals ?? [], allergens: f.allergens ?? [], notForDiets: f.notForDiets ?? [] };
    },
    // QRY-GetDietaryRestrictions answers only the lists; the member is the one asked (DIV-208: "de undefined").
    getRestrictions: async (familyId, memberId, call) => ({
      ...(await get<Omit<MemberRestrictions, 'memberId'>>('nutrition', 'GetDietaryRestrictions', { familyId, memberId }, call)),
      memberId,
    }),
  };
}
