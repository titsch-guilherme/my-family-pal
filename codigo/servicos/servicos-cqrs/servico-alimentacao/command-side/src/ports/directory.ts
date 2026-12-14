// Members of a family as this service needs them to authorize (RN-IDF-MEMBRO-012, -013): the service decides on its
// own projection of the identity events (DEC-070 item 5), never on the token claims alone. The query side's projector
// keeps it in the `-read` table (`FAMILY#<id>` / `DIRECTORY`); the command side only reads it.

import type { FamilyDirectory } from '../domain/members.ts';

export type { DirectoryMember, FamilyDirectory, MemberKind } from '../domain/members.ts';

export interface MemberDirectory {
  get(familyId: string): Promise<FamilyDirectory | undefined>;
}
