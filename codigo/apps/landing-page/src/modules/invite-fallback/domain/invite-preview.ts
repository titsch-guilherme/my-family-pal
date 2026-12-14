/**
 * Public invite preview (QRY-GetInvitePreview). `unavailable` is the SAME answer for an expired,
 * used, cancelled or unknown token (RN-IDF-CONVITE-015): the screen does not tell the cases apart.
 */
export type InvitePreview =
  | {
      readonly state: 'valid';
      /** `link`: links the person's account to a dependent's profile (RF-IDF-CONVITE-014), not a new member. */
      readonly type: 'join' | 'link';
      readonly familyName: string;
      readonly inviterFirstName: string;
      readonly invitedName?: string;
    }
  | { readonly state: 'unavailable' };
