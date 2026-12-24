import type { FamilyAssistant } from '../../domain/family-assistant.ts';

/** The month of the approved prototype: synthetic data. The actions are accepted, and nothing keeps them. */
export function createFakeFamilyAssistant(): FamilyAssistant {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return {
    month: async () => ({
      percentOfCap: 82,
      available: true,
      resetsOn: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-01`,
      cuts: { toolCalls: 2, duration: 1, modelCalls: 0, inputTokens: 0 },
    }),
    prepare: async () => ({ confirmationId: crypto.randomUUID(), expiresAt: new Date(Date.now() + 5 * 60_000), signInNeeded: false }),
    execute: async () => undefined,
  };
}
