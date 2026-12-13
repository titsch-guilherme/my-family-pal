// In-memory household of the prototypes (05-design/telas/3-aprovado/saude-e-exercicios): Guilherme looking, Marina and
// the dependent Theo; "today" 8 Dec 2026 (01-requisitos-funcionais/_artefatos/dados-de-exemplo). Synthetic data only.

import type { HouseholdGateway } from '../../domain/household-gateway.ts';
import type { Household, Member } from '../../domain/workouts.ts';

export const FAMILY_ID = 'f-1';
export const GUILHERME = 'm-guilherme';
export const MARINA = 'm-marina';
export const THEO = 'm-theo';
export const TODAY = '2026-12-08';
/** The prototypes' clock: 8 Dec 2026, 19:42 local. */
export const NOW = new Date(2026, 11, 8, 19, 42, 0).getTime();

const member = (memberId: string, displayName: string, kind: Member['kind'], extra: Partial<Member> = {}): Member => ({
  memberId,
  displayName,
  kind,
  hasLinkedAccount: kind === 'adult',
  isGuardianOf: false,
  ...extra,
});

export const sampleMembers = (): Member[] => [
  member(GUILHERME, 'Guilherme', 'adult'),
  member(MARINA, 'Marina', 'adult'),
  member(THEO, 'Theo', 'dependent', { isGuardianOf: true }),
];

export interface FakeHouseholdState {
  viewerMemberId: string;
  members: Member[];
  today: string;
  now: number;
}

export const createFakeHouseholdState = (): FakeHouseholdState => ({ viewerMemberId: GUILHERME, members: sampleMembers(), today: TODAY, now: NOW });

export function createFakeHouseholdGateway(state: FakeHouseholdState = createFakeHouseholdState()): HouseholdGateway {
  return {
    async getHousehold() {
      const me = state.members.find((m) => m.memberId === state.viewerMemberId)!;
      const household: Household = { familyId: FAMILY_ID, viewerMemberId: me.memberId, viewerKind: me.kind, members: state.members };
      return household;
    },
    today: () => state.today,
    now: () => state.now,
  };
}
