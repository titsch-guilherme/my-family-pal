/**
 * Prévia pública do convite (QRY-GetInvitePreview). `unavailable` é a MESMA resposta para token expirado,
 * usado, cancelado ou inexistente (RN-IDF-CONVITE-015): a tela não distingue os casos.
 */
export type InvitePreview =
  | {
      readonly state: 'valid';
      readonly familyName: string;
      readonly inviterFirstName: string;
      readonly invitedName?: string;
    }
  | { readonly state: 'unavailable' };
