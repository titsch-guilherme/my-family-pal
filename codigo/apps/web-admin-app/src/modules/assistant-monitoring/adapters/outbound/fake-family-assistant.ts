import type { FamilyAssistant } from '../../domain/family-assistant.ts';
import { exceptionsMade, keepAction } from './fake-open-family.ts';

const SPENT_USD = 2.46;
const DEFAULT_CAP_USD = 3;

/** The month of the approved prototype: synthetic data. */
export function createFakeFamilyAssistant(): FamilyAssistant {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return {
    month: async ({ familyId }) => ({
      percentOfCap: (SPENT_USD / (exceptionsMade().find((each) => each.familyId === familyId)?.capUsd ?? DEFAULT_CAP_USD)) * 100,
      available: true,
      resetsOn: `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-01`,
      cuts: { toolCalls: 2, duration: 1, modelCalls: 0, inputTokens: 0 },
    }),
    prepare: async () => ({ confirmationId: crypto.randomUUID(), expiresAt: new Date(Date.now() + 5 * 60_000), signInNeeded: false }),
    execute: async (action) => keepAction(action),
  };
}
