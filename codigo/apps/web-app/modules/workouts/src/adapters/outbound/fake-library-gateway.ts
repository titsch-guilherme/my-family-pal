// In-memory library, workouts and plans (owned by the library/plan capability).

import type { LibraryGateway } from '../../domain/library-gateway.ts';

export interface FakeLibraryState {
  variant: string | null;
}

export const createFakeLibraryState = (variant: string | null = null): FakeLibraryState => ({ variant });

export function createFakeLibraryGateway(_state: FakeLibraryState, _latencyMs = 0): LibraryGateway {
  return {} as LibraryGateway; // filled by the library/plan capability
}
