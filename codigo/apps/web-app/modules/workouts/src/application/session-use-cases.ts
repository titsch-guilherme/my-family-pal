// Use cases of the guided session and its summary (one per intention).

import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';
import type { SessionGateway } from '../domain/session-gateway.ts';

export function createSessionUseCases(_session: SessionGateway, _library: LibraryGateway, household: HouseholdGateway) {
  return {
    getHousehold: household.getHousehold,
    now: () => household.now(),
  };
}

export type SessionUseCases = ReturnType<typeof createSessionUseCases>;
