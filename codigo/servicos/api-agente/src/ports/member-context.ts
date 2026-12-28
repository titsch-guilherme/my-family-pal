import type { Locale } from '../domain/message-request.ts';
import type { ChatRole } from '../domain/suggestions.ts';
import type { UnitChoice } from '../domain/units.ts';
import type { Caller } from './caller.ts';

export interface MemberContext {
  readonly familyId: string;
  readonly familyName: string;
  readonly memberId: string;
  readonly displayName: string;
  readonly role: ChatRole;
  /** Absent: never chosen, so the language of the app decides (`unitsOf`). */
  readonly units?: UnitChoice;
  /** Of the app, when it was chosen there. Only a channel that does not send one reads it. */
  readonly language?: Locale;
}

/** Family and role of the person of the chat, read fresh from the family service (QRY-GetMyContext), with the units of the account (QRY-GetMyPreferences). */
export interface MemberContextReader {
  /** `undefined`: the person has no account yet or is in no family. */
  read(caller: Caller): Promise<MemberContext | undefined>;
}

export interface DependentsReader {
  /** Ids of the dependents this person is responsible for now (QRY-ListFamilyMembers, `isGuardianOf`). */
  dependentsOf(caller: Caller, member: MemberContext): Promise<readonly string[]>;
}
