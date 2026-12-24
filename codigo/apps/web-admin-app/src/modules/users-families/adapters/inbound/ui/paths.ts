export const FAMILIES_PATH = '/families';

/** `families/:familyId` and `families/users/:userId`. */
export const recordPath = (account: { readonly kind: 'user' | 'family'; readonly id: string }): string =>
  `${FAMILIES_PATH}/${account.kind === 'user' ? 'users/' : ''}${encodeURIComponent(account.id)}`;
