// Members of a family as the service's rules see them (the projection of the identity events, see ports/directory.ts).

export type MemberKind = 'adult' | 'dependent';

export interface DirectoryMember {
  readonly memberId: string;
  readonly kind: MemberKind;
  readonly role: 'admin' | 'member' | null;
  /** Account linked to the member; a dependent without an account has none. */
  readonly userId: string | null;
  readonly status: 'active' | 'removed';
  readonly updatedAt: string;
}

export interface FamilyDirectory {
  readonly familyId: string;
  readonly members: ReadonlyArray<DirectoryMember>;
}
