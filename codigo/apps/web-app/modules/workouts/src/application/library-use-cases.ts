// Use cases of the exercise library, workouts and plans (one per intention).

import type { HouseholdGateway } from '../domain/household-gateway.ts';
import type { LibraryGateway } from '../domain/library-gateway.ts';

export function createLibraryUseCases(_library: LibraryGateway, household: HouseholdGateway) {
  return {
    getHousehold: household.getHousehold,
    today: () => household.today(),
  };
}

export type LibraryUseCases = ReturnType<typeof createLibraryUseCases>;
