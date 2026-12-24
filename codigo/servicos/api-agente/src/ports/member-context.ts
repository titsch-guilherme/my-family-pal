import type { ChatRole } from '../domain/suggestions.ts';
import type { Caller } from './caller.ts';

export interface MemberContext {
  readonly familyId: string;
  readonly familyName: string;
  readonly memberId: string;
  readonly displayName: string;
  readonly role: ChatRole;
}

/** Family and role of the person of the chat, read fresh from the family service (QRY-GetMyContext). */
export interface MemberContextReader {
  /** `undefined`: the person has no account yet or is in no family. */
  read(caller: Caller): Promise<MemberContext | undefined>;
}

export interface DependentsReader {
  /** Ids of the dependents this person is responsible for now (QRY-ListFamilyMembers, `isGuardianOf`). */
  dependentsOf(caller: Caller, member: MemberContext): Promise<readonly string[]>;
}
