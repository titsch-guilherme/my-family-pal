// HTTP adapter of the Home: reads each owning service through its own query (ADR-0042, RN-INI-RESUMO-009). What the
// person just wrote in another module is waited for (ADR-0078): the modules record the versions of their commands on the
// shared API client, and each read here sends the ones of the documents it reads (DEC-900).

import type { ServiceSlug } from '@mfp/contracts';
import { healthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { nutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { query, readYourWritesOf, versionsParam, type HttpClient, type QueryParams } from '@mfp/web-networking';
import type { Call, HomeGateway, MyContext } from '../../domain/home-gateway.ts';
import type { WeekMenu } from '../../domain/meals.ts';
import type { WorkoutPlanView } from '../../domain/next-workout.ts';
import type { PanelMember } from '../../domain/panel.ts';
import type { HomeHealthSummary, HomeNutritionSummary } from '../../domain/summaries.ts';

interface Page<T> {
  readonly items: readonly T[];
}

/** Health and nutrition work out "today" and each day in the device's time zone (DEC-120, DEC-333). */
const withTimeZone = (http: HttpClient): HttpClient => ({
  request: (request) => http.request({ ...request, headers: { ...request.headers, 'X-Time-Zone': Intl.DateTimeFormat().resolvedOptions().timeZone } }),
});

export function createHttpHomeGateway(http: HttpClient): HomeGateway {
  const zoned = withTimeZone(http);
  const get = <T>(service: ServiceSlug, name: string, params: QueryParams, call?: Call) =>
    query<T>(service === 'family' ? http : zoned, { service, name, params, ...(call?.signal ? { signal: call.signal } : {}) });
  const written = readYourWritesOf(http);
  /** A read of health or nutrition: waits for the documents of the kinds it reads that this session wrote. */
  const getCaughtUp = <T>(service: 'health' | 'nutrition', name: string, params: QueryParams, call?: Call) => {
    const kinds: ReadonlyArray<string> = (service === 'health' ? healthReadScope(name) : nutritionReadScope(name)).kinds;
    return written.readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
      (pending) => get<T>(service, name, { ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) }, call),
      call?.signal,
    );
  };

  /** A read of the family service: waits for the version this session wrote of the family, or of the own account. */
  const getFamily = <T>(aggregateId: string | undefined, name: string, params: QueryParams, call?: Call) =>
    written.read(aggregateId, (minVersion) => get<T>('family', name, { ...params, ...(minVersion === undefined ? {} : { minVersion }) }, call), call?.signal);
  let me: string | undefined;

  return {
    async myContext(call) {
      const context = await getFamily<MyContext>(me, 'GetMyContext', {}, call);
      me = context.userId;
      return context;
    },
    async failedInvites(familyId, call) {
      const page = await getFamily<Page<{ inviteId: string; invitedName: string; targetMemberId: string; state: 'open' | 'expired' }>>(familyId, 'ListPendingInvites', { familyId }, call);
      return page.items.filter((i) => i.state === 'expired').map(({ inviteId, invitedName, targetMemberId }) => ({ inviteId, invitedName, targetMemberId }));
    },
    weekMenu: async (familyId, weekStart, call) => (await getCaughtUp<{ menu: WeekMenu | null }>('nutrition', 'GetWeeklyMenu', { familyId, weekStart }, call)).menu,
    workoutPlan: (familyId, memberId, call) => getCaughtUp<WorkoutPlanView>('health', 'GetWorkoutPlan', { familyId, memberId }, call),
    async members(familyId, call) {
      const members: PanelMember[] = [];
      let nextToken: string | null | undefined;
      do {
        const page: Page<PanelMember> & { readonly nextToken?: string | null } = await getFamily(familyId, 'ListFamilyMembers', { familyId, limit: 100, ...(nextToken ? { nextToken } : {}) }, call);
        members.push(...page.items);
        nextToken = page.nextToken;
      } while (nextToken);
      return members;
    },
    nutritionSummary: (familyId, { date, from }, call) => getCaughtUp<HomeNutritionSummary>('nutrition', 'GetHomeNutritionSummary', { familyId, date, from }, call),
    healthSummary: (familyId, { date, from }, call) => getCaughtUp<HomeHealthSummary>('health', 'GetHomeHealthSummary', { familyId, date, from }, call),
    async otherMembers(familyId, memberId, call) {
      const page = await getFamily<Page<{ memberId: string; status: string }>>(familyId, 'ListFamilyMembers', { familyId, limit: 10 }, call);
      return page.items.filter((m) => m.memberId !== memberId && m.status !== 'removed').length;
    },
    recipes: async (familyId, call) => (await getCaughtUp<Page<unknown>>('nutrition', 'SearchRecipes', { familyId }, call)).items.length,
    ownWorkouts: async (familyId, memberId, call) => (await getCaughtUp<Page<unknown>>('health', 'ListWorkouts', { familyId, memberId, limit: 1 }, call)).items.length,
    // INI-P-10: api-agente does not serve QRY-ListConversations yet (it has no route in the web API); the step stays not done.
    ownConversations: async () => undefined,
  };
}
