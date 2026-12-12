// In-memory guided sessions (owned by the execucao-de-treino capability).

import type { LibraryGateway } from '../../domain/library-gateway.ts';
import type { SessionGateway } from '../../domain/session-gateway.ts';

export interface FakeSessionState {
  variant: string | null;
}

export const createFakeSessionState = (variant: string | null = null): FakeSessionState => ({ variant });

export function createFakeSessionGateway(_state: FakeSessionState, _library: LibraryGateway, _latencyMs = 0): SessionGateway {
  return {};
}
