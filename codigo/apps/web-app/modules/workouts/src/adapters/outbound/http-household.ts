// HTTP adapter of HouseholdGateway (servico-identidade-familia: QRY-GetMyContext, QRY-ListFamilyMembers) and the
// family id the health commands and queries need.

import { HttpError, query, readMyContext, readYourWritesOf, type HttpClient } from '@mfp/web-networking';
import type { Call, HouseholdGateway } from '../../domain/household-gateway.ts';
import type { Household, Member, MemberKind } from '../../domain/workouts.ts';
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

export interface HttpHousehold extends HouseholdGateway {
  /** The viewer's family id, kept from the last read: it does not change while the members do. */
  familyId(call?: Call): Promise<string>;
}

/** A failure that says nothing about the family: the next read may work. */
const passing = (e: unknown): boolean => e instanceof HttpError && (e.kind === 'network' || e.kind === 'timeout' || (e.kind === 'http' && !e.isClientError));

export function createHttpHousehold(http: HttpClient): HttpHousehold {
  let last: Household | null = null;
  // What this session wrote in the family module (ADR-0078): whoever was just added shows here at once.
  const written = readYourWritesOf(http);
  const get = <T>(name: string, params: Record<string, string>, call?: Call) =>
    query<T>(http, { service: 'family', name, params, ...(call?.signal ? { signal: call.signal } : {}) });
  async function load(call?: Call): Promise<Household> {
    const context = await readMyContext<MyContext>(http, call?.signal);
    if (!context.family) throw Object.assign(new Error('no_family'), { status: 404 });
    const { familyId } = context.family;
    const members: Member[] = [];
    let nextToken: string | null = null;
    do {
      const page: { items: MemberItem[]; nextToken: string | null } = await written.read(
        familyId,
        (minVersion) => get('ListFamilyMembers', { familyId, limit: '100', ...(nextToken ? { nextToken } : {}), ...(minVersion === undefined ? {} : { minVersion: String(minVersion) }) }, call),
        call?.signal,
      );
      for (const m of page.items) {
        if (m.status !== 'active') continue;
        members.push({ memberId: m.memberId, displayName: m.displayName, kind: m.kind, hasLinkedAccount: m.hasLinkedAccount ?? m.kind === 'adult', isGuardianOf: m.isGuardianOf ?? false });
      }
      nextToken = page.nextToken;
    } while (nextToken);
    return { familyId, viewerMemberId: context.family.memberId, viewerKind: context.family.kind, members };
  }
  // Read every time: whoever joined the family since the last read shows. While the service cannot answer (no
  // connection, 5xx, 429) the last answer stands, so a workout in progress still opens; a refusal (401, 403) never does.
  const household = async (call?: Call): Promise<Household> => {
    try {
      return (last = await load(call));
    } catch (e) {
      if (last && passing(e)) return { ...last, stale: true };
      throw e;
    }
  };
  return {
    getHousehold: household,
    familyId: async (call) => (last ?? (await household(call))).familyId,
    today: () => localToday(),
    now: () => Date.now(),
  };
}
