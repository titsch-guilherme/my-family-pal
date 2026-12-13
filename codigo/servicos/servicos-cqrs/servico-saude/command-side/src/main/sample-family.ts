import type { FamilyDirectory } from '../domain/model.ts';

/**
 * Sample family of the approved prototypes (ART-DADOS-EXEMPLO: Guilherme admin, Marina adult member, Lia dependent
 * without an account), only for the `memory` local profile, where no identity event reaches this process. The ids
 * are the sample's; `x-dev-actor` uses them as `userId`. Synthetic data only.
 */
export const SAMPLE_FAMILY: FamilyDirectory = {
  familyId: 'familia-guilherme',
  members: [
    { memberId: 'guilherme', kind: 'adult', role: 'admin', userId: 'guilherme', status: 'active', updatedAt: '2026-12-08T00:00:00.000Z' },
    { memberId: 'marina', kind: 'adult', role: 'member', userId: 'marina', status: 'active', updatedAt: '2026-12-08T00:00:00.000Z' },
    { memberId: 'lia', kind: 'dependent', role: null, userId: null, status: 'active', updatedAt: '2026-12-08T00:00:00.000Z' },
  ],
};
