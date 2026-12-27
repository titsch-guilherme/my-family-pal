import { command, query, type HttpClient } from '@mfp/web-networking';
import type { FamilyAction, FamilyAssistant } from '../../domain/family-assistant.ts';
import type { MonthSummary } from '../../domain/usage.ts';
import { refusalOf } from './refusal.ts';

interface AdminGetAssistantUsageDto {
  readonly families: readonly {
    readonly familyId: string;
    readonly percentOfCap: number;
    readonly available: boolean;
    readonly resetsOn: string;
    readonly limitedRequests: Partial<MonthSummary['cuts']>;
  }[];
}
interface PreviewDto {
  readonly confirmationId: string;
  readonly expiresAt: string;
  readonly recentPasskeyRequired: boolean;
}

const COMMAND = {
  'set-cap': 'AdminSetFamilyAssistantCapException',
  'remove-cap': 'AdminRemoveFamilyAssistantCapException',
  pause: 'AdminSuspendAssistant',
  resume: 'AdminResumeAssistant',
} as const satisfies Record<FamilyAction['type'], string>;

const bodyOf = (action: FamilyAction): Record<string, unknown> => {
  const { familyId, familyName, reason } = action;
  switch (action.type) {
    case 'set-cap':
      return { familyId, familyName, monthlyCapUsd: action.capUsd, ...(action.until ? { until: action.until } : {}), reason };
    case 'remove-cap':
      return { familyId, reason };
    case 'pause': {
      const about = action.user ? { scope: 'user', userId: action.user.userId, userName: action.user.name } : { scope: 'family' };
      return { ...about, familyId, familyName, ...(action.until ? { until: action.until } : {}), reason };
    }
    case 'resume':
      return { ...(action.user ? { scope: 'user', userId: action.user.userId } : { scope: 'family' }), familyId, reason };
  }
};

export function createHttpFamilyAssistant(http: HttpClient): FamilyAssistant {
  return {
    async month({ familyId, reason }, { signal } = {}) {
      const { families } = await query<AdminGetAssistantUsageDto>(http, { service: 'agent', name: 'AdminGetAssistantUsage', params: { familyId }, sensitiveParams: { reason }, ...(signal ? { signal } : {}) });
      const family = families.find((each) => each.familyId === familyId);
      if (!family) return null;
      const { percentOfCap, available, resetsOn, limitedRequests } = family;
      // The contract leaves out a limit that stopped nothing.
      return { percentOfCap, available, resetsOn, cuts: { toolCalls: 0, duration: 0, modelCalls: 0, inputTokens: 0, ...limitedRequests } };
    },
    async prepare(action) {
      try {
        const { result } = await command<PreviewDto>(http, { service: 'agent', name: COMMAND[action.type], body: { ...bodyOf(action), dryRun: true } });
        if (!result) throw new Error('preview without result');
        return { confirmationId: result.confirmationId, expiresAt: new Date(result.expiresAt), signInNeeded: result.recentPasskeyRequired };
      } catch (error) {
        throw refusalOf(error, 'not-done');
      }
    },
    async execute(action, confirmationId) {
      try {
        // One key per confirmation: a repeated request never acts twice.
        await command(http, { service: 'agent', name: COMMAND[action.type], body: { ...bodyOf(action), confirmationId }, idempotencyKey: confirmationId });
      } catch (error) {
        throw refusalOf(error, 'outcome-unknown');
      }
    },
  };
}
