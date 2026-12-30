import type { AiClient } from '../domain/ai-client.ts';

/** The clients that registered themselves in the families' pool (ADR-0093). */
export interface AiClients {
  /** `undefined`: there is none with this id. */
  find(clientId: string): Promise<AiClient | undefined>;
}
