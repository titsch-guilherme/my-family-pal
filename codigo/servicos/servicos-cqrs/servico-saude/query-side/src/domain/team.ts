import type { DirectoryMember } from './model.ts';

/** Who the operators act as in a family, with the id the command side records as the author (its `domain/team.ts`). */
export const TEAM: DirectoryMember = { memberId: 'mfp-team', kind: 'adult', role: null, userId: null, status: 'active', updatedAt: '' };
/** What the family reads (RN-BKO-API-004). The apps show an author who is not a member as it comes. */
const TEAM_NAME = 'Equipe My Family Pal';

export const authorOf = (memberId: string): string => (memberId === TEAM.memberId ? TEAM_NAME : memberId);
