// Cognito triggers of the identity service (ADR-0015):
// - pre sign-up: in `dev`, only invited Google accounts get in (PQ-073);
// - pre token generation v2: adds `mfp:uid`, `mfp:memberships` and `mfp:guardian_of` (plus the Google profile the
//   command side reads) to the access token, from this service's own read model. Fail closed: an error fails the login.
import type { FamilyView, UserView } from '../../../domain/views.ts';
import type { ReadModelRepository } from '../../../ports/read-model.ts';

/** Invited e-mails (lower case), or `undefined` when the environment is open to any Google account. */
export type AllowlistSource = () => Promise<ReadonlySet<string> | undefined>;

export class NotInvitedError extends Error {
  constructor() {
    super('This Google account was not invited to this environment.');
    this.name = 'NotInvitedError';
  }
}

/** Above this many families the token would grow too much; only the current one is kept (security §1, rule 3). */
export const MAX_MEMBERSHIPS = 10;

interface UserAttributes {
  readonly sub?: string;
  readonly email?: string;
  readonly name?: string;
  readonly picture?: string;
  readonly [attribute: string]: string | undefined;
}

export interface PreSignUpEvent {
  readonly triggerSource: string;
  readonly request: { readonly userAttributes: UserAttributes };
  response: { autoConfirmUser?: boolean; autoVerifyEmail?: boolean; autoVerifyPhone?: boolean };
}

export interface PreTokenEvent {
  readonly triggerSource: string;
  readonly request: { readonly userAttributes: UserAttributes };
  response: {
    claimsAndScopeOverrideDetails?: {
      accessTokenGeneration?: { claimsToAddOrOverride?: Record<string, string> };
      idTokenGeneration?: { claimsToAddOrOverride?: Record<string, string> };
    };
  };
}

const allowed = async (allowlist: AllowlistSource, email: string | undefined): Promise<boolean> => {
  const list = await allowlist();
  if (!list) return true;
  return email !== undefined && list.has(email.trim().toLowerCase());
};

export const createPreSignUpHandler = (allowlist: AllowlistSource) => async (event: PreSignUpEvent) => {
  // Only Google: accounts with an own password or created by an admin are refused (ADR-0015).
  if (event.triggerSource !== 'PreSignUp_ExternalProvider') throw new Error('Only Google sign-in is accepted.');
  if (!(await allowed(allowlist, event.request.userAttributes.email))) throw new NotInvitedError();
  return event;
};

/** Family claims of a user, as the security model describes them (`<familyId>:<admin|member|dependent>`). */
export const familyClaims = (user: UserView | undefined, family: FamilyView | undefined) => {
  if (!user || !family) return { memberships: '', guardianOf: '' };
  const member = family.members.find((m) => m.userId === user.userId && m.status === 'active');
  if (!member) return { memberships: '', guardianOf: '' };
  const role = member.kind === 'dependent' ? 'dependent' : member.role;
  if (!role) return { memberships: '', guardianOf: '' };
  // Every active adult is guardian of every dependent (RN-IDF-MEMBRO-004, revised by DIV-015).
  const guardianOf = role === 'dependent' ? [] : family.members.filter((m) => m.kind === 'dependent').map((m) => m.memberId);
  return { memberships: `${family.familyId}:${role}`, guardianOf: guardianOf.join(' ') };
};

export const createPreTokenHandler = (views: ReadModelRepository, allowlist: AllowlistSource) => async (event: PreTokenEvent) => {
  const attributes = event.request.userAttributes;
  const userId = attributes.sub;
  if (!userId) throw new Error('missing sub');
  // Revalidated on every token (refresh included): removing an e-mail from the allowlist ends access (ADR-0015).
  if (!(await allowed(allowlist, attributes.email))) throw new NotInvitedError();
  const user = await views.getUser(userId);
  const family = user?.familyId ? await views.getFamily(user.familyId) : undefined;
  const { memberships, guardianOf } = familyClaims(user, family);
  const claims: Record<string, string> = { 'mfp:uid': userId, 'mfp:memberships': memberships, 'mfp:guardian_of': guardianOf };
  // The command side reads the Google profile from the access token claims (RN-IDF-AUTH-003).
  for (const key of ['email', 'name', 'picture'] as const) {
    const value = attributes[key];
    if (value) claims[key] = value;
  }
  event.response = { claimsAndScopeOverrideDetails: { accessTokenGeneration: { claimsToAddOrOverride: claims } } };
  return event;
};
