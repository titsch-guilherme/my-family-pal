// HTTP adapter of HouseholdGateway (servico-identidade-familia: QRY-GetMyContext, QRY-ListFamilyMembers) and the
// family id the health commands and queries need.

import { query, type HttpClient } from '@mfp/web-networking';
import type { Call, HouseholdGateway } from '../../domain/household-gateway.ts';
import type { Household, Member, MemberKind } from '../../domain/workouts.ts';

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

const localToday = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export interface HttpHousehold extends HouseholdGateway {
  /** The viewer's family id (loads the context once). */
  familyId(call?: Call): Promise<string>;
}

export function createHttpHousehold(http: HttpClient): HttpHousehold {
  let cached: Promise<Household> | null = null;
  const get = <T>(name: string, params: Record<string, string>, call?: Call) =>
    query<T>(http, { service: 'family', name, params, ...(call?.signal ? { signal: call.signal } : {}) });
  async function load(call?: Call): Promise<Household> {
    const context = await get<MyContext>('GetMyContext', {}, call);
    if (!context.family) throw Object.assign(new Error('no_family'), { status: 404 });
    const { familyId } = context.family;
    const members: Member[] = [];
    let nextToken: string | null = null;
    do {
      const page: { items: MemberItem[]; nextToken: string | null } = await get('ListFamilyMembers', { familyId, limit: '100', ...(nextToken ? { nextToken } : {}) }, call);
      for (const m of page.items) {
        if (m.status !== 'active') continue;
        members.push({ memberId: m.memberId, displayName: m.displayName, kind: m.kind, hasLinkedAccount: m.hasLinkedAccount ?? m.kind === 'adult', isGuardianOf: m.isGuardianOf ?? false });
      }
      nextToken = page.nextToken;
    } while (nextToken);
    return { familyId, viewerMemberId: context.family.memberId, viewerKind: context.family.kind, members };
  }
  const household = (call?: Call) => (cached ??= load(call).catch((e: unknown) => {
    cached = null;
    throw e;
  }));
  return {
    getHousehold: household,
    familyId: async (call) => (await household(call)).familyId,
    today: localToday,
    now: () => Date.now(),
  };
}
