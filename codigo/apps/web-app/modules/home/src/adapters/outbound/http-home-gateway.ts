// HTTP adapter of the Home: reads each owning service through its own query (ADR-0042, RN-INI-RESUMO-009). What the
// person just wrote in another module is waited for (ADR-0078): the modules record the versions of their commands on the
// shared API client, and each read here sends the ones of the documents it reads (DEC-900).

import type { ServiceSlug } from '@mfp/contracts';
import { healthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { nutritionReadScope } from '@mfp/contracts/nutrition/read-scopes.ts';
import { query, readMyContext, readYourWritesOf, versionsParam, type HttpClient, type QueryParams } from '@mfp/web-networking';
import type { Call, HomeGateway, MyContext } from '../../domain/home-gateway.ts';
import type { WeekMenu } from '../../domain/meals.ts';
import type { McpRequest } from '../../domain/notices.ts';
import type { OwnGoal, OwnPlan, OwnTargets } from '../../domain/own-home.ts';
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
    return (service === 'nutrition' ? readYourWritesOf(http, 'nutrition') : written).readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
      (pending) => get<T>(service, name, { ...params, ...(pending.length > 0 ? { versions: versionsParam(pending) } : {}) }, call),
      call?.signal,
    );
  };

  /** A read of the family service: waits for the version this session wrote of the family, or of the person's own account. */
  const getFamily = <T>(aggregateId: string | undefined, name: string, params: QueryParams, call?: Call) =>
    written.read(aggregateId, (minVersion) => get<T>('family', name, { ...params, ...(minVersion === undefined ? {} : { minVersion }) }, call), call?.signal);

  return {
    myContext: (call) => readMyContext<MyContext>(http, call?.signal),
    async failedInvites(familyId, call) {
      const page = await getFamily<Page<{ inviteId: string; invitedName: string; targetMemberId: string; state: 'open' | 'expired' }>>(familyId, 'ListPendingInvites', { familyId }, call);
      return page.items.filter((i) => i.state === 'expired').map(({ inviteId, invitedName, targetMemberId }) => ({ inviteId, invitedName, targetMemberId }));
    },
    async mcpRequests(userId, call) {
      const { requests = [] } = await getFamily<{ readonly requests?: readonly McpRequest[] }>(userId, 'GetMyMcpAccess', {}, call);
      return requests.map(({ connectionId, name }) => ({ connectionId, name }));
    },
    weekMenu: async (familyId, weekStart, call) => (await getCaughtUp<{ menu: WeekMenu | null }>('nutrition', 'GetWeeklyMenu', { familyId, weekStart }, call)).menu,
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
    ownTargets: (familyId, memberId, call) => getCaughtUp<OwnTargets>('nutrition', 'GetMemberMacroTargets', { familyId, memberId, includeHistory: true }, call),
    ownGoals: async (familyId, memberId, call) => (await getCaughtUp<Page<OwnGoal>>('health', 'ListGoals', { familyId, memberId, status: 'active' }, call)).items,
    ownPlan: (familyId, memberId, call) => getCaughtUp<OwnPlan>('health', 'GetWorkoutPlan', { familyId, memberId }, call),
    trainingNow: async (familyId, memberId, call) => (await getCaughtUp<{ readonly session: object | null }>('health', 'GetActiveWorkoutSession', { familyId, memberId }, call)).session !== null,
    // INI-P-10: api-agente does not serve QRY-ListConversations yet (it has no route in the web API); the step stays not done.
    ownConversations: async () => undefined,
  };
}
