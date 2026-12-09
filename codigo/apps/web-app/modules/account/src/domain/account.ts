// Account of the signed-in person in servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). The family
// itself belongs to the family module; this module only needs to know whether there is one.

export interface AccountContext {
  readonly userId: string;
  readonly displayName: string;
  readonly family: { readonly familyId: string; readonly name: string; readonly memberId: string } | null;
}

/** Version of the Terms of Use and Privacy Policy accepted when the account is created (PQ-051: texts pending). */
export const CURRENT_TERMS_VERSION = 'terms-draft-2026-12';

/** Where the person lands after signing in (RF-IDF-AUTH-005). */
export type StartDestination = 'terms' | 'create-family' | 'home';

export const startDestination = (context: AccountContext | null): StartDestination =>
  context === null ? 'terms' : context.family ? 'home' : 'create-family';

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? '';
