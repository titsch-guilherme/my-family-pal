/**
 * Public invite preview (QRY-GetInvitePreview). `unavailable` is the SAME answer for an expired,
 * used, cancelled or unknown token (RN-IDF-CONVITE-015): the screen does not tell the cases apart.
 */
export type InvitePreview =
  | {
      readonly state: 'valid';
      readonly familyName: string;
      readonly inviterFirstName: string;
      readonly invitedName?: string;
    }
  | { readonly state: 'unavailable' };
