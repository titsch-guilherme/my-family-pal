// HTTP adapter of FoodsGateway: servico-alimentacao (slug nutrition) over @mfp/web-networking; the user's family and
// role come from the identity service (QRY-GetMyContext), as the account module reads them.

import { command, isHttpError, query, type HttpClient } from '@mfp/web-networking';
import type { FoodDetail, FoodPage, FoodsContext } from '../../domain/food.ts';
import { FoodsError, type Call, type FoodsGateway } from '../../domain/foods-gateway.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly memberId: string; readonly kind: string; readonly role: string | null } | null;
}

interface MemberItem {
  readonly memberId: string;
  readonly displayName: string;
  readonly userId?: string;
}

export function createHttpFoodsGateway(http: HttpClient): FoodsGateway {
  const signal = (call?: Call) => (call?.signal ? { signal: call.signal } : {});
  const get = <T>(service: 'nutrition' | 'family', name: string, params: Record<string, string>, call?: Call) =>
    query<T>(http, { service, name, params, ...signal(call) });
  const send = async <T = Record<string, unknown>>(name: string, body: object): Promise<T> => {
    try {
      return ((await command<T>(http, { service: 'nutrition', name, body })).result ?? {}) as T;
    } catch (error) {
      const code = isHttpError(error) ? (error.problem?.code as string | undefined) : undefined;
      throw code ? new FoodsError(code) : error;
    }
  };

  return {
    async getContext(call) {
      const me = await get<MyContext>('family', 'GetMyContext', {}, call);
      if (!me.family) return null;
      const { familyId, memberId, kind, role } = me.family;
      let memberNames: Record<string, string> = {};
      try {
        const page = await get<{ items: MemberItem[] }>('family', 'ListFamilyMembers', { familyId, limit: '100' }, call);
        memberNames = Object.fromEntries(page.items.flatMap((m) => [[m.memberId, m.displayName], ...(m.userId ? [[m.userId, m.displayName]] : [])]));
      } catch {
        // Names only decorate "cadastrado por"; the catalog works without them.
      }
      const context: FoodsContext = { familyId, memberId, canEdit: kind !== 'dependent' && role !== null, memberNames };
      return context;
    },
    searchFoods: (familyId, params, call) =>
      get<FoodPage>('nutrition', 'SearchFoods', { familyId, ...Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')) }, call),
    getFood: (familyId, foodId, call) => get<FoodDetail>('nutrition', 'GetFood', { familyId, foodId }, call),
    createFood: (familyId, input) => send<{ foodId: string }>('CreateFood', { familyId, ...input }),
    addFoodToFamilyCatalog: (familyId, baseFoodId, defaultMeasure) =>
      send<{ foodId: string }>('AddFoodToFamilyCatalog', { familyId, baseFoodId, ...(defaultMeasure ? { defaultMeasure } : {}) }),
    updateFood: async (familyId, foodId, changes) => void (await send('UpdateFood', { familyId, foodId, ...changes })),
    deleteFood: async (familyId, foodId) => void (await send('DeleteFood', { familyId, foodId })),
    addFoodMeasure: async (familyId, foodId, measure) => void (await send('AddFoodMeasure', { familyId, foodId, measure })),
    setFoodAllergens: async (familyId, foodId, allergens, notForDiets) =>
      void (await send('SetFoodAllergens', { familyId, foodId, allergens: [...allergens], notForDiets: [...notForDiets] })),
  };
}
