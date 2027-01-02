// Account of the signed-in person in servico-identidade-familia (RF-IDF-AUTH-005/-008/-010/-011). The family
// itself belongs to the family module; this module only needs to know whether there is one.

import LEGAL from '@mfp/contracts/legal/legal-versions.json' with { type: 'json' };
export interface AccountContext {
  readonly userId: string;
  readonly displayName: string;
  readonly family: { readonly familyId: string; readonly name: string; readonly memberId: string } | null;
  /** Version of the legal texts the account accepted (GetMyContext); an older one asks for a new acceptance. */
  readonly termsAcceptedVersion?: string | null;
  /** Version in force on the service (GetMyContext, cr01 IDF-003); absent from older services. */
  readonly currentTermsVersion?: string | null;
}

/**
 * A read of the account with the version of the terms in force, which also comes when there is no account yet: a build
 * older than that version can still create one (DIV-2765). Absent from services older than that field.
 */
export interface AccountReading {
  readonly account: AccountContext | null;
  readonly currentTermsVersion?: string | null;
}

/**
 * Version of the legal texts the landing publishes (RN-LND-LEGAL-004). Only a fallback: the service says which version
 * is in force (GetMyContext.currentTermsVersion, cr01 IDF-003), also before the account exists (404); this one is used
 * against a service older than that field.
 */
export const CURRENT_TERMS_VERSION: string = LEGAL.acceptanceVersion;

/** The version in force (RN-IDF-AUTH-011): the service's, or the bundled one when it does not say. */
export const termsInForce = (reading: Pick<AccountReading, 'currentTermsVersion'> | null | undefined): string => reading?.currentTermsVersion || CURRENT_TERMS_VERSION;

/** What the terms screen says of each document: the numbers of the version that accepting records (RN-LND-LEGAL-004). */
export function legalVersions(version: string): { readonly terms: string; readonly privacy: string } | null {
  const match = /^terms-([^+]+)\+privacy-(.+)$/.exec(version);
  return match?.[1] && match[2] ? { terms: match[1], privacy: match[2] } : null;
}

/** Where the person lands after signing in (RF-IDF-AUTH-005). */
export type StartDestination = 'terms' | 'create-family' | 'home';

export const startDestination = (context: AccountContext | null): StartDestination =>
  context === null || needsNewAcceptance(context) ? 'terms' : afterTerms(context);

/** A newer version of the terms is in force than the one the account accepted (RF-IDF-AUTH-011 C03). */
export const needsNewAcceptance = (context: AccountContext): boolean =>
  !!context.termsAcceptedVersion && context.termsAcceptedVersion !== termsInForce(context);

/** Where the person goes once the terms in force are accepted. */
export const afterTerms = (context: AccountContext | null): Exclude<StartDestination, 'terms'> => (context?.family ? 'home' : 'create-family');

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? '';
