import type { DirectoryMember } from './model.ts';

/**
 * Who acts in a family for the operators (RN-BKO-API-004): an adult, so the same rules let it change the data of every
 * member. No member has this id, and only the trail keeps the operator's; the query side shows it by name.
 */
export const TEAM: DirectoryMember = { memberId: 'mfp-team', kind: 'adult', role: null, userId: null, status: 'active', updatedAt: '' };
