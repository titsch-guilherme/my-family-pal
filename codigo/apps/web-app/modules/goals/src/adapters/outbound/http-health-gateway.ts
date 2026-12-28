// HTTP adapter of HealthGateway: servico-saude (codigo/contratos/health) and, for the viewer and the members,
// servico-identidade-familia (QRY-GetMyContext, QRY-ListFamilyMembers), over @mfp/web-networking.

import { healthReadScope } from '@mfp/contracts/health/read-scopes.ts';
import { command, createCreationKeys, isHttpError, query, readMyContext, readYourWritesOf, versionsParam, type HttpClient } from '@mfp/web-networking';
import type { Call, HealthGateway } from '../../domain/health-gateway.ts';
import type { BodyAssessmentSummary, Goal, HealthProfile, Household, Member, MemberKind, ProgressHistory } from '../../domain/health.ts';
import { withTimeZone } from './health-http-client.ts';
import { localToday } from './local-date.ts';

interface MyContext {
  readonly family: { readonly familyId: string; readonly memberId: string; readonly kind: MemberKind } | null;
}

interface MemberItem {
  readonly memberId: string;
  readonly displayName: string;
  readonly kind: MemberKind;
  readonly status: 'pending' | 'active' | 'removed';
  readonly hasLinkedAccount?: boolean;
  readonly isGuardianOf?: boolean;
}

const drop = <T extends object>(o: T): Record<string, string> =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, String(v)]));

/** What changes or takes away what each creation made (DIV-2084). */
const UNDONE_BY = {
  CreateGoal: ['UpdateGoal', 'DeleteGoal'],
  RecordProgress: ['UpdateProgressEntry', 'DeleteProgressEntry'],
  RecordBodyAssessment: ['DeleteBodyAssessment', 'UpdateProgressEntry', 'DeleteProgressEntry'],
} as const;

export function createHttpHealthGateway(client: HttpClient): HealthGateway {
  // X-Time-Zone on every health call (DEC-120): the service computes "today" in the device's time zone.
  const http = withTimeZone(client);
  // What this session wrote, here and in the family module (ADR-0078), kept by the outer client that every module shares.
  const written = readYourWritesOf(client);
  let familyId: string | null = null;
  const plain = <T>(service: 'health' | 'family', name: string, params: Record<string, string>, call?: Call) =>
    query<T>(http, { service, name, params, ...(call?.signal ? { signal: call.signal } : {}) });
  /**
   * A read of health waits for the documents of the kinds it reads that this session wrote (ADR-0078, DEC-900): the start
   * of the goal just created is its current value, not the entry before it (DIV-2345).
   */
  const get = <T>(service: 'health' | 'family', name: string, params: Record<string, string>, call?: Call): Promise<T> => {
    if (service !== 'health') return plain<T>(service, name, params, call);
    const kinds: ReadonlyArray<string> = healthReadScope(name).kinds;
    return written.readMany(
      (aggregateId) => kinds.some((kind) => aggregateId.startsWith(`${kind}/`)),
      (pending) => plain<T>(service, name, pending.length > 0 ? { ...params, versions: versionsParam(pending) } : params, call),
      call?.signal,
    );
  };
  const keys = createCreationKeys<keyof typeof UNDONE_BY>(UNDONE_BY);
  /** The versions a command wrote are recorded for the next reads, here and in the other modules, such as the goal of the Home (ADR-0078, DIV-379). */
  const accepted = async (name: string, body: object, idempotencyKey?: string) => {
    const answer = await command(http, { service: 'health', name, body: { familyId: await family(), ...body }, ...(idempotencyKey ? { idempotencyKey } : {}) });
    written.record(answer.versions);
    keys.answered(name);
    return answer;
  };
  const send = async (name: string, body: object): Promise<void> => void (await accepted(name, body));
  /** A command that creates an aggregate: its id comes back in `aggregateId` (DEC-050). Trying again after a lost answer does not make a second one. */
  const create = async (name: keyof typeof UNDONE_BY, body: object): Promise<string> => (await keys.creating(name, body, (key) => accepted(name, body, key))).aggregateId ?? '';
  /** A deletion: what the service no longer has is done, as after a lost answer (DIV-2180). */
  const erase = async (name: string, body: object, notFound: string): Promise<void> => {
    try {
      await send(name, body);
    } catch (e) {
      if (!isHttpError(e) || e.problem?.code !== notFound) throw e;
      keys.answered(name);
    }
  };
  async function household(call?: Call): Promise<Household> {
    const context = await readMyContext<MyContext>(client, call?.signal);
    if (!context.family) throw Object.assign(new Error('no_family'), { status: 404 });
    const id = context.family.familyId;
    familyId = id;
    const members: Member[] = [];
    let nextToken: string | null = null;
    do {
      const page: { items: MemberItem[]; nextToken: string | null } = await written.read(
        id,
        (minVersion) => get('family', 'ListFamilyMembers', drop({ familyId: id, limit: 100, nextToken, minVersion }), call),
        call?.signal,
      );
      for (const m of page.items) {
        if (m.status !== 'active') continue;
        members.push({ memberId: m.memberId, displayName: m.displayName, kind: m.kind, hasLinkedAccount: m.hasLinkedAccount ?? false, isGuardianOf: m.isGuardianOf ?? false });
      }
      nextToken = page.nextToken;
    } while (nextToken);
    return { familyId: id, viewerMemberId: context.family.memberId, viewerKind: context.family.kind, members };
  }
  const family = async (call?: Call) => familyId ?? (await household(call)).familyId;

  return {
    today: localToday,
    getHousehold: household,
    listGoals: async (memberId, status, call) => (await get<{ items: Goal[] }>('health', 'ListGoals', drop({ familyId: await family(call), memberId, status }), call)).items,
    getGoal: async (goalId, call) => get<Goal>('health', 'GetGoal', { familyId: await family(call), goalId }, call),
    getProgressHistory: async (q, call) => get<ProgressHistory>('health', 'GetProgressHistory', drop({ familyId: await family(call), ...q }), call),
    createGoal: async (goal) => ({ goalId: await create('CreateGoal', goal) }),
    updateGoal: (goalId, changes) => send('UpdateGoal', { goalId, ...changes }),
    deleteGoal: (goalId) => erase('DeleteGoal', { goalId }, 'goal-not-found'),
    recordProgress: async (entry) => void (await create('RecordProgress', entry)),
    // The contract's note is a string (no null): an empty note clears it.
    updateProgressEntry: (entryId, changes) => send('UpdateProgressEntry', { entryId, ...changes, ...(changes.note === null ? { note: '' } : {}) }),
    deleteProgressEntry: (entryId) => erase('DeleteProgressEntry', { entryId }, 'entry-not-found'),
    recordBodyAssessment: async (assessment) => void (await create('RecordBodyAssessment', assessment)),
    deleteBodyAssessment: (assessmentId) => erase('DeleteBodyAssessment', { assessmentId }, 'assessment-not-found'),
    listBodyAssessments: async (memberId, call) =>
      (await get<{ items: BodyAssessmentSummary[] }>('health', 'ListBodyAssessments', { familyId: await family(call), memberId }, call)).items,
    getHealthProfile: async (memberId, call) => get<HealthProfile>('health', 'GetHealthProfile', { familyId: await family(call), memberId }, call),
    updateHealthProfile: (memberId, changes) => send('UpdateHealthProfile', { memberId, ...changes }),
  };
}
