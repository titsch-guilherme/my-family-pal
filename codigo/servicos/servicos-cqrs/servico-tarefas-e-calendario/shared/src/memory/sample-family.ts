import type { FamilyDirectory } from '../model.ts';

const updatedAt = '2026-12-01T00:00:00.000Z';

/**
 * Sample family of the prototypes (ART-DADOS-EXEMPLO), only for the `memory` local profile, where no identity event
 * reaches the process. `x-dev-actor` uses the ids as `userId`. Synthetic data only.
 */
export const SAMPLE_FAMILY: FamilyDirectory = {
  familyId: 'familia-guilherme',
  members: [
    { memberId: 'guilherme', kind: 'adult', role: 'admin', userId: 'guilherme', status: 'active', updatedAt },
    { memberId: 'marina', kind: 'adult', role: 'member', userId: 'marina', status: 'active', updatedAt },
    { memberId: 'theo', kind: 'dependent', role: null, userId: 'theo', status: 'active', updatedAt },
    { memberId: 'lia', kind: 'dependent', role: null, userId: null, status: 'active', updatedAt },
  ],
};
