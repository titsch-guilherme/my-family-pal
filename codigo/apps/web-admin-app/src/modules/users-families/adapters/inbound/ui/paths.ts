export const FAMILIES_PATH = '/families';

/** Router state of the link from the record of a user to their family. */
export interface CameFromMember {
  readonly fromUserId: string;
}

/** `families/:familyId` and `families/users/:userId`. */
export const recordPath = (account: { readonly kind: 'user' | 'family'; readonly id: string }): string =>
  `${FAMILIES_PATH}/${account.kind === 'user' ? 'users/' : ''}${encodeURIComponent(account.id)}`;
