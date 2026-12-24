import { query, type HttpClient } from '@mfp/web-networking';
import type { MonthSummary, UsageReport } from '../../domain/usage.ts';

interface FamilyDto {
  readonly familyId: string;
  readonly familyName: string;
  readonly capUsd: number;
  readonly capSource: 'default' | 'exception';
  readonly percentOfCap: number;
  readonly available: boolean;
  readonly resetsOn: string;
}
interface AdminGetAssistantUsageDto {
  readonly month: string;
  readonly summary: {
    readonly costUsd: number;
    readonly activeFamilies: number;
    readonly averagePerActiveFamilyUsd: number;
    readonly targetPerFamilyUsd: number;
    readonly familiesAtCap: number;
    readonly usageBands: MonthSummary['bands'];
    readonly limitedRequests: Partial<MonthSummary['cuts']>;
  };
  readonly families: readonly FamilyDto[];
  readonly nextCursor: string | null;
}

export function createHttpUsageReport(http: HttpClient): UsageReport {
  return {
    async month({ cursor, signal } = {}) {
      const { month, summary, families, nextCursor } = await query<AdminGetAssistantUsageDto>(http, {
        service: 'agent',
        name: 'AdminGetAssistantUsage',
        ...(cursor ? { params: { cursor } } : {}),
        ...(signal ? { signal } : {}),
      });
      return {
        month,
        summary: {
          costUsd: summary.costUsd,
          activeFamilies: summary.activeFamilies,
          averageUsd: summary.averagePerActiveFamilyUsd,
          targetUsd: summary.targetPerFamilyUsd,
          familiesAtCap: summary.familiesAtCap,
          bands: summary.usageBands,
          // The contract leaves out a limit that stopped nothing.
          cuts: { toolCalls: 0, duration: 0, modelCalls: 0, inputTokens: 0, ...summary.limitedRequests },
        },
        families: families.map(({ capSource, familyId, familyName, percentOfCap, capUsd, available, resetsOn }) => ({
          familyId,
          familyName,
          percentOfCap,
          capUsd,
          exception: capSource === 'exception',
          available,
          resetsOn,
        })),
        nextCursor,
      };
    },
  };
}
