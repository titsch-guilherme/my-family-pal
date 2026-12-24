import type { FamilyUsage, UsageReport } from '../../domain/usage.ts';

const pad = (value: number) => String(value).padStart(2, '0');

/** Numbers of the approved prototypes: synthetic data. */
export function createFakeUsageReport(): UsageReport {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const family = (familyId: string, familyName: string, percentOfCap: number, capUsd = 3): FamilyUsage => ({
    familyId,
    familyName,
    percentOfCap,
    capUsd,
    exception: capUsd !== 3,
    available: percentOfCap < 100,
    resetsOn: `${next.getFullYear()}-${pad(next.getMonth() + 1)}-01`,
  });
  return {
    month: async () => ({
      month: `${now.getFullYear()}-${pad(now.getMonth() + 1)}`,
      summary: {
        costUsd: 412.8,
        activeFamilies: 318,
        averageUsd: 1.3,
        targetUsd: 1,
        familiesAtCap: 9,
        bands: { upTo50: 241, from50To80: 52, from80To100: 16, atCap: 9 },
        cuts: { toolCalls: 88, duration: 41, modelCalls: 12, inputTokens: 5 },
      },
      families: [family('fam_9S1D', 'Família Souza', 100), family('fam_7Q2K', 'Família de Guilherme', 82), family('fam_3A8B', 'Família Andrade', 41, 8)],
      nextCursor: null,
    }),
  };
}
