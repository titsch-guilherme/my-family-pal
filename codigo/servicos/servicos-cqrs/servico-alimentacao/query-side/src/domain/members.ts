// Members of a family as the service's rules see them (the projection of the identity events, see ports/directory.ts).

export type MemberKind = 'adult' | 'dependent';

/** Whether an operator blocked an account or a family (RN-BKO-ACAO-003), with a delivery guard of its own. */
export interface AccessState {
  readonly blocked: boolean;
  readonly updatedAt: string;
}

export interface DirectoryMember {
  readonly memberId: string;
  readonly kind: MemberKind;
  readonly role: 'admin' | 'member' | null;
  /** Account linked to the member; a dependent without an account has none. */
  readonly userId: string | null;
  readonly status: 'active' | 'removed';
  readonly updatedAt: string;
  /** The parts of the member that changed before `updatedAt`. */
  readonly partsAt?: Readonly<Partial<Record<'account' | 'role' | 'status', string>>> | undefined;
  /** State of the linked account. */
  readonly access?: AccessState | undefined;
}

export interface FamilyDirectory {
  readonly familyId: string;
  readonly members: ReadonlyArray<DirectoryMember>;
  readonly access?: AccessState | undefined;
}
