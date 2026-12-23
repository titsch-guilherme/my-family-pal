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

interface Page<T> {
  readonly items: readonly T[];
}

export function createHttpHomeGateway(http: HttpClient): HomeGateway {
  const get = <T>(service: ServiceSlug, name: string, params: QueryParams, call?: Call) =>
    query<T>(http, { service, name, params, ...(call?.signal ? { signal: call.signal } : {}) });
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

  return {
    myContext: (call) => get<MyContext>('family', 'GetMyContext', {}, call),
    async failedInvites(familyId, call) {
      const page = await get<Page<{ inviteId: string; invitedName: string; targetMemberId: string; state: 'open' | 'expired' }>>('family', 'ListPendingInvites', { familyId }, call);
      return page.items.filter((i) => i.state === 'expired').map(({ inviteId, invitedName, targetMemberId }) => ({ inviteId, invitedName, targetMemberId }));
    },
    weekMenu: async (familyId, weekStart, call) => (await getCaughtUp<{ menu: WeekMenu | null }>('nutrition', 'GetWeeklyMenu', { familyId, weekStart }, call)).menu,
    workoutPlan: (familyId, memberId, call) => getCaughtUp<WorkoutPlanView>('health', 'GetWorkoutPlan', { familyId, memberId }, call),
    async otherMembers(familyId, memberId, call) {
      const page = await written.read(
        familyId,
        (minVersion) => get<Page<{ memberId: string; status: string }>>('family', 'ListFamilyMembers', { familyId, limit: 10, ...(minVersion === undefined ? {} : { minVersion }) }, call),
        call?.signal,
      );
      return page.items.filter((m) => m.memberId !== memberId && m.status !== 'removed').length;
    },
    recipes: async (familyId, call) => (await getCaughtUp<Page<unknown>>('nutrition', 'SearchRecipes', { familyId }, call)).items.length,
    ownWorkouts: async (familyId, memberId, call) => (await getCaughtUp<Page<unknown>>('health', 'ListWorkouts', { familyId, memberId, limit: 1 }, call)).items.length,
    // INI-P-10: api-agente does not serve QRY-ListConversations yet (it has no route in the web API); the step stays not done.
    ownConversations: async () => undefined,
  };
}
