/** Author the command side records for what the operators create (its `domain/team.ts`). */
const TEAM_AUTHOR = 'mfp-team';
/** What the family reads (RN-BKO-API-004). The apps show an author who is not a member as it comes. */
const TEAM_NAME = 'Equipe My Family Pal';

export const authorOf = (createdBy: string): string => (createdBy === TEAM_AUTHOR ? TEAM_NAME : createdBy);
