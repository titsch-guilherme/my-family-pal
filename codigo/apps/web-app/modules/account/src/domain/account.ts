// Account of the signed-in person in servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). The family
// itself belongs to the family module; this module only needs to know whether there is one.

import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
export interface AccountContext {
  readonly userId: string;
  readonly displayName: string;
  readonly family: { readonly familyId: string; readonly name: string; readonly memberId: string } | null;
  /** Version of the legal texts the account accepted (GetMyContext); an older one asks for a new acceptance. */
  readonly termsAcceptedVersion?: string | null;
}

/** Version of the Terms of Use and Privacy Policy accepted when the account is created (PQ-051: texts pending). */
/** Version of the legal texts accepted at the first access (RN-IDF-AUTH-011), the one the landing publishes (RN-LND-LEGAL-004). */
export const CURRENT_TERMS_VERSION: string = LEGAL.acceptanceVersion;

/** Where the person lands after signing in (RF-IDF-AUTH-005). */
export type StartDestination = 'terms' | 'create-family' | 'home';

export const startDestination = (context: AccountContext | null): StartDestination =>
  context === null || needsNewAcceptance(context) ? 'terms' : afterTerms(context);

/** A newer version of the terms is in force than the one the account accepted (RF-IDF-AUTH-011 C03). */
export const needsNewAcceptance = (context: AccountContext): boolean =>
  !!context.termsAcceptedVersion && context.termsAcceptedVersion !== CURRENT_TERMS_VERSION;

/** Where the person goes once the terms in force are accepted. */
export const afterTerms = (context: AccountContext | null): Exclude<StartDestination, 'terms'> => (context?.family ? 'home' : 'create-family');

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? '';
