// Cognito triggers of the identity service (ADR-0015):
// - pre sign-up: in `dev`, only invited Google accounts get in (PQ-073);
// - E2E test accounts (ADR-0066, RF-IDF-TESTE-003): the only users with a password. They are created by the server
//   (`AdminCreateUser`) in the reserved e-mail domain and only while the environment allows them; the same check
//   runs on every token, so turning the flag off ends their sessions. They skip the allowlist of Google accounts;
// - product e-mail and password sign-in (ADR-0071, RF-IDF-SENHA-*): self sign-up only through the service (signed
//   client metadata), only while `auth.password-sign-in.enabled` is on, never in the reserved test domain and, in dev,
//   only for invited e-mails. A user that only has a password gets no token while the flag is off. The first Google
//   sign-in with the e-mail of a confirmed password user is linked to it (RN-IDF-SENHA-009);
// - pre token generation v2: adds `mfp:uid`, `mfp:memberships` and `mfp:guardian_of` (plus the Google profile the
//   command side reads) to the access token, from this service's own read model. Fail closed: an error fails the login.
//   The token of an AI client connected to the member MCP server gets none of it (RN-IA-MCP-003).
import { randomUUID } from 'node:crypto';
import { isTestAccountEmail, TEST_ACCOUNT_EMAIL_DOMAIN } from '@mfp/contracts';
import type { FamilyView, LoginProvider, UserView } from '../../../domain/views.ts';
import type { AccessLog, ReadModelRepository } from '../../../ports/read-model.ts';
import type { TimelineStore } from '../../../ports/timeline.ts';

/** Invited e-mails (lower case), or `undefined` when the environment is open to any Google account. */
export type AllowlistSource = () => Promise<ReadonlySet<string> | undefined>;

/**
 * Whether E2E test accounts are accepted right now: never in prod, only where the infrastructure turned them on, and
 * only while the feature flag `auth.password-sign-in.enabled` is on (read with a short cache; unreadable = refused).
 */
export type TestAccountGate = () => Promise<boolean>;
export const noTestAccounts: TestAccountGate = async () => false;

export class TestAccountsDisabledError extends Error {
  constructor() {
    super('Test accounts are disabled in this environment.');
    this.name = 'TestAccountsDisabledError';
  }
}

/** A test account has the reserved e-mail and no federated identity (a Google user always has `identities`). */
const isTestAccount = (attributes: UserAttributes): boolean => isTestAccountEmail(attributes.email) && !attributes.identities;

/** Whether product password sign-in is on right now (AppConfig flag; unreadable = off). Every environment. */
export type PasswordSignInGate = () => Promise<boolean>;

/** A native (e-mail and password) user of the pool. */
export interface NativeUser {
  readonly username: string;
  readonly confirmed: boolean;
}

/** The pool, as the pre sign-up trigger needs it to link a first Google sign-in (ADR-0071, section 4). */
export interface UserDirectory {
  /** Native user (no federated identity) with this e-mail, if any. */
  findNativeByEmail(userPoolId: string, email: string): Promise<NativeUser | undefined>;
  /** Links the Google identity (`Cognito_Subject` = the Google subject) to the native user. */
  linkGoogle(userPoolId: string, nativeUsername: string, googleSubject: string): Promise<void>;
  deleteUser(userPoolId: string, username: string): Promise<void>;
  /** Whether any user of the pool (Google, password, confirmed or not) already has this e-mail. */
  hasAccount(userPoolId: string, email: string): Promise<boolean>;
}

/** Checks the signature the service puts in the client metadata of `SignUp` (ADR-0071, section 3). */
export type SignUpVerifier = (email: string, clientMetadata: Readonly<Record<string, string>> | undefined) => Promise<boolean>;

/** Checks the signature of a resend or reset code the service asked for (DEC-353). */
export type CodeRequestVerifier = (
  kind: 'resend' | 'reset',
  email: string,
  clientMetadata: Readonly<Record<string, string>> | undefined,
) => Promise<boolean>;

export interface PasswordSignIn {
  readonly enabled: PasswordSignInGate;
  readonly verifySignUp: SignUpVerifier;
  readonly directory: UserDirectory;
}

/** Default: password sign-in off, nothing signed, an empty pool. */
export const noPasswordSignIn: PasswordSignIn = {
  enabled: async () => false,
  verifySignUp: async () => false,
  directory: {
    findNativeByEmail: async () => undefined,
    linkGoogle: async () => {
      throw new Error('No user directory.');
    },
    deleteUser: async () => {
      throw new Error('No user directory.');
    },
    hasAccount: async () => {
      throw new Error('No user directory.');
    },
  },
};

export class PasswordSignInDisabledError extends Error {
  constructor() {
    super('E-mail and password sign-in is disabled in this environment.');
    this.name = 'PasswordSignInDisabledError';
  }
}

/** An operator blocked the account or its family: no sign-in and no refresh (RN-BKO-ACAO-003). */
export class AccountBlockedError extends Error {
  constructor() {
    super('The account is blocked.');
    this.name = 'AccountBlockedError';
  }
}

export class ReservedEmailError extends Error {
  constructor() {
    super('This e-mail domain is reserved.');
    this.name = 'ReservedEmailError';
  }
}

/**
 * The e-mail already has an account (RN-IDF-SENHA-003, -010): no second user. The service answers this sign-up as any
 * other, so the screen never tells whether the e-mail has an account.
 */
export class AccountExistsError extends Error {
  constructor() {
    super('Account exists for this e-mail.');
    this.name = 'AccountExistsError';
  }
}

export class UnsignedSignUpError extends Error {
  constructor() {
    super('Sign-up must go through the identity service.');
    this.name = 'UnsignedSignUpError';
  }
}

const normalized = (email: string | undefined): string => (email ?? '').trim().toLowerCase();
const inReservedDomain = (email: string): boolean => email.endsWith(`@${TEST_ACCOUNT_EMAIL_DOMAIN}`);
/** No federated identity and not a test account: the user can only enter with a password. */
const isPasswordOnly = (attributes: UserAttributes): boolean =>
  !attributes.identities && attributes['cognito:user_status'] !== 'EXTERNAL_PROVIDER' && !isTestAccountEmail(attributes.email);
/** A user that only signs in with Google: no password exists for it, so no password gate applies. */
const isGoogleOnly = (userName: string | undefined, attributes: UserAttributes): boolean =>
  attributes['cognito:user_status'] === 'EXTERNAL_PROVIDER' || googleSubject(userName) !== undefined;
/** What the account can sign in with: a password user linked to Google has both (RN-IDF-SENHA-009). */
const loginProvidersOf = (userName: string | undefined, attributes: UserAttributes): ReadonlyArray<LoginProvider> => {
  if (isGoogleOnly(userName, attributes)) return ['google'];
  return attributes.identities ? ['google', 'password'] : ['password'];
};
/** `Google_<subject>` is the user name Cognito gives a first Google sign-in. */
const googleSubject = (userName: string | undefined): string | undefined =>
  userName?.startsWith('Google_') ? userName.slice('Google_'.length) : undefined;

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
  readonly userName?: string;
  readonly userPoolId?: string;
  readonly request: { readonly userAttributes: UserAttributes; readonly clientMetadata?: Readonly<Record<string, string>> };
  response: { autoConfirmUser?: boolean; autoVerifyEmail?: boolean; autoVerifyPhone?: boolean };
}

/**
 * Scope of the assistant's API (ADR-0015). Added here and not asked for by the apps: a password sign-in has no scopes to
 * ask for, and sessions that already exist get it on the next refresh.
 */
const ASSISTANT_SCOPE = 'mfp-agent/chat';

export interface PreTokenEvent {
  readonly triggerSource: string;
  readonly userName?: string;
  readonly userPoolId?: string;
  readonly callerContext?: { readonly clientId?: string };
  readonly request: { readonly userAttributes: UserAttributes; readonly scopes?: ReadonlyArray<string> };
  response: {
    claimsAndScopeOverrideDetails?: {
      accessTokenGeneration?: { claimsToAddOrOverride?: Record<string, string>; claimsToSuppress?: string[]; scopesToAdd?: string[]; scopesToSuppress?: string[] };
      idTokenGeneration?: { claimsToAddOrOverride?: Record<string, string>; claimsToSuppress?: string[] };
    };
  };
}

/** Login of the member MCP server (ADR-0084). Absent where the environment does not have it. */
export interface MemberMcpLogin {
  /** Whether it is the client of one of the apps. Whoever else has a client in the pool registered it by itself (ADR-0093). */
  readonly isApp: (userPoolId: string, clientId: string) => Promise<boolean>;
  /** App client of the E2E (RF-IA-MCP-009); `undefined`: the environment has none. */
  readonly testClientId: () => Promise<string | undefined>;
}

/** The test client of the MCP takes test accounts only (RN-IA-MCP-012). */
export class TestClientOnlyError extends Error {
  constructor() {
    super('This client only signs in test accounts.');
    this.name = 'TestClientOnlyError';
  }
}

/** An AI client signs in with Google only: who has a password comes in with the Google of the same e-mail (DEC-948). */
export class GoogleOnlyClientError extends Error {
  constructor() {
    super('This client only signs in with Google.');
    this.name = 'GoogleOnlyClientError';
  }
}

/** An AI client may ask for these whatever the pool allows: with them, the token would read the profile or change the account. */
const PERSONAL_SCOPES = ['openid', 'email', 'profile', 'phone', 'aws.cognito.signin.user.admin'];
const PERSONAL_CLAIMS = ['email', 'email_verified', 'name', 'picture', 'phone_number', 'phone_number_verified', 'locale', 'identities', 'cognito:groups'];

/**
 * Whether the token goes to an AI client: to any client that is not one of the apps (ADR-0093). Where the pool has no member
 * MCP, no other client exists. An event that does not say the client is of none of the apps.
 */
const isOfAiClient = async (event: PreTokenEvent, login: MemberMcpLogin | undefined): Promise<boolean> => login !== undefined && !(await login.isApp(event.userPoolId ?? '', event.callerContext?.clientId ?? ''));

const allowed = async (allowlist: AllowlistSource, email: string | undefined): Promise<boolean> => {
  const list = await allowlist();
  if (!list) return true;
  return email !== undefined && list.has(email.trim().toLowerCase());
};

export const createPreSignUpHandler =
  (allowlist: AllowlistSource, testAccounts: TestAccountGate = noTestAccounts, password: PasswordSignIn = noPasswordSignIn) =>
  async (event: PreSignUpEvent) => {
  const attributes = event.request.userAttributes;
  switch (event.triggerSource) {
    case 'PreSignUp_AdminCreateUser':
      // E2E test account: created by the server only, in the reserved domain, while the environment allows it.
      if (!isTestAccount(attributes)) throw new Error('Only test accounts are created by an administrator.');
      if (!(await testAccounts())) throw new TestAccountsDisabledError();
      return event;
    case 'PreSignUp_SignUp': {
      // Product self sign-up (RF-IDF-SENHA-001): never confirmed here; the user confirms the e-mail with the code.
      const email = normalized(attributes.email);
      if (inReservedDomain(email)) throw new ReservedEmailError();
      if (!(await password.enabled())) throw new PasswordSignInDisabledError();
      if (!(await password.verifySignUp(email, event.request.clientMetadata))) throw new UnsignedSignUpError();
      if (!(await allowed(allowlist, email))) throw new NotInvitedError();
      // With the e-mail alias, Cognito would create a second user next to a Google user (or an unconfirmed one) of
      // the same e-mail; that account goes on alone (RN-IDF-SENHA-010). Without the pool id, nothing is created.
      if (!event.userPoolId || (await password.directory.hasAccount(event.userPoolId, email))) throw new AccountExistsError();
      return event;
    }
    case 'PreSignUp_ExternalProvider': {
      const email = normalized(attributes.email);
      if (!(await allowed(allowlist, email))) throw new NotInvitedError();
      // RN-IDF-SENHA-009: the Google identity joins a confirmed password user of the same verified e-mail; an
      // unconfirmed one is discarded. Cognito may fail this first sign-in after the link ("Already found an entry
      // for username"); the clients retry it once (ADR-0071).
      const subject = googleSubject(event.userName);
      const pool = event.userPoolId;
      if (!email || !subject || !pool || attributes.email_verified !== 'true') return event;
      const native = await password.directory.findNativeByEmail(pool, email);
      if (native?.confirmed) await password.directory.linkGoogle(pool, native.username, subject);
      else if (native) await password.directory.deleteUser(pool, native.username);
      return event;
    }
    default:
      throw new Error(`Unexpected sign-up source: ${event.triggerSource}.`);
  }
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

/** One token given to an app: `signIn` when the person signed in, and not when the app renewed the session by itself. */
export interface Access {
  readonly userId: string;
  readonly clientId: string;
  readonly signIn: boolean;
  readonly loginProviders: ReadonlyArray<LoginProvider>;
}

/** Keeps the last use of each app for the backoffice (RF-BKO-VISAO-002). Never fails or delays a sign-in. */
export type AccessRecorder = (access: Access) => Promise<void>;

const RECORD_LIMIT_MS = 500;

export const createAccessRecorder =
  (log: AccessLog, timeline: Pick<TimelineStore, 'put'>, now: () => Date, onError: (error: unknown) => void, limitMs = RECORD_LIMIT_MS): AccessRecorder =>
  async ({ userId, clientId, signIn, loginProviders }) => {
    const at = now().toISOString();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        Promise.all([
          log.recordAccess({ userId, clientId, lastUsedAt: at, loginProviders }),
          signIn ? timeline.put({ userId }, { id: randomUUID(), at, type: 'account', event: 'SignedIn', actorType: 'user', actorId: userId, clientId }) : undefined,
        ]),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('timed out')), limitMs);
        }),
      ]);
    } catch (error) {
      onError(error);
    } finally {
      clearTimeout(timer);
    }
  };

export const createPreTokenHandler =
  (views: ReadModelRepository, allowlist: AllowlistSource, testAccounts: TestAccountGate = noTestAccounts, passwordSignIn: PasswordSignInGate = noPasswordSignIn.enabled, onAccess: AccessRecorder = async () => {}, mcp?: MemberMcpLogin) =>
  async (event: PreTokenEvent) => {
  const attributes = event.request.userAttributes;
  const userId = attributes.sub;
  if (!userId) throw new Error('missing sub');
  if (isTestAccount(attributes)) {
    // Checked on every token (refresh included): turning the flag off ends the test sessions (RN-IDF-TESTE-009).
    if (!(await testAccounts())) throw new TestAccountsDisabledError();
  } else if (!(await allowed(allowlist, attributes.email))) {
    // Revalidated on every token (refresh included): removing an e-mail from the allowlist ends access (ADR-0015).
    throw new NotInvitedError();
  } else if (isPasswordOnly(attributes) && !(await passwordSignIn())) {
    // Sign-in and refresh of a password-only user end while the flag is off (RN-IDF-SENHA-011); linked users go on.
    throw new PasswordSignInDisabledError();
  }
  const testClientId = await mcp?.testClientId();
  const byTestClient = testClientId !== undefined && event.callerContext?.clientId === testClientId;
  if (byTestClient && !isTestAccount(attributes)) throw new TestClientOnlyError();
  const ofAiClient = byTestClient || (await isOfAiClient(event, mcp));
  if (ofAiClient && isPasswordOnly(attributes)) throw new GoogleOnlyClientError();
  const user = await views.getUser(userId);
  const family = user?.familyId ? await views.getFamily(user.familyId) : undefined;
  if (user?.block || family?.block) throw new AccountBlockedError();
  if (ofAiClient) {
    // This token stays with an AI client: it only says who the person is, on every renewal too (RN-IA-MCP-003). Without
    // `mfp:uid` the services and the assistant do not take it either.
    event.response = { claimsAndScopeOverrideDetails: { accessTokenGeneration: { claimsToSuppress: ['cognito:groups'], scopesToSuppress: PERSONAL_SCOPES }, idTokenGeneration: { claimsToSuppress: PERSONAL_CLAIMS } } };
    return event;
  }
  const { memberships, guardianOf } = familyClaims(user, family);
  const clientId = event.callerContext?.clientId;
  // Only of a registered account: nothing would erase the record of one that does not exist.
  if (user && clientId) {
    await onAccess({ userId, clientId, signIn: event.triggerSource !== 'TokenGeneration_RefreshTokens', loginProviders: loginProvidersOf(event.userName, attributes) });
  }
  const claims: Record<string, string> = { 'mfp:uid': userId, 'mfp:memberships': memberships, 'mfp:guardian_of': guardianOf };
  // The command side reads the Google profile from the access token claims (RN-IDF-AUTH-003).
  for (const key of ['email', 'name', 'picture'] as const) {
    const value = attributes[key];
    if (value) claims[key] = value;
  }
  event.response = { claimsAndScopeOverrideDetails: { accessTokenGeneration: { claimsToAddOrOverride: claims, scopesToAdd: [ASSISTANT_SCOPE] } } };
  return event;
};

export interface PreAuthenticationEvent {
  readonly triggerSource: string;
  readonly userName?: string;
  readonly request: { readonly userAttributes: UserAttributes };
  response: Record<string, unknown>;
}

/**
 * Pre authentication: closes the password path of every native user, a password user linked to Google included,
 * while the flag is off (RN-IDF-SENHA-011). Test accounts follow their own gate (RN-IDF-TESTE-009).
 *
 * Cognito also runs it when a returning Google user signs in through the hosted UI (seen in prod on 2026-12-14:
 * every Google sign-in after the first was refused with the flag off). A Google-only user has no password, so it
 * always goes on here; the allowlist is checked in pre token generation.
 */
export const createPreAuthenticationHandler =
  (testAccounts: TestAccountGate = noTestAccounts, passwordSignIn: PasswordSignInGate = noPasswordSignIn.enabled) =>
  async (event: PreAuthenticationEvent) => {
    if (isGoogleOnly(event.userName, event.request.userAttributes)) return event;
    if (isTestAccountEmail(event.request.userAttributes.email)) {
      if (!(await testAccounts())) throw new TestAccountsDisabledError();
    } else if (!(await passwordSignIn())) {
      throw new PasswordSignInDisabledError();
    }
    return event;
  };

export interface CustomMessageEvent {
  readonly triggerSource: string;
  readonly request: {
    readonly userAttributes: UserAttributes;
    readonly codeParameter?: string;
    readonly clientMetadata?: Readonly<Record<string, string>>;
  };
  response: { smsMessage?: string | null; emailMessage?: string | null; emailSubject?: string | null };
}

type Locale = 'en-US' | 'pt-BR';
type CodeKind = 'sign-up' | 'reset';

// Provisional texts (RN-IDF-SENHA-006); the final ones move to the text catalog with the prototypes of the new screens.
const CODE_EMAILS: Readonly<Record<Locale, Readonly<Record<CodeKind, { subject: string; body: (code: string) => string }>>>> = {
  'en-US': {
    'sign-up': {
      subject: 'Your My Family Pal code',
      body: (code) => `<p>Your code to confirm your e-mail is <strong>${code}</strong>.</p><p>It expires in 24 hours. If you did not create an account, ignore this e-mail.</p>`,
    },
    reset: {
      subject: 'Reset your My Family Pal password',
      body: (code) => `<p>Your code to set a new password is <strong>${code}</strong>.</p><p>It expires in 1 hour. If you did not ask for it, ignore this e-mail: your password stays the same.</p>`,
    },
  },
  'pt-BR': {
    'sign-up': {
      subject: 'Seu código do My Family Pal',
      body: (code) => `<p>Seu código para confirmar o e-mail é <strong>${code}</strong>.</p><p>Ele vale por 24 horas. Se você não criou uma conta, ignore este e-mail.</p>`,
    },
    reset: {
      subject: 'Nova senha do My Family Pal',
      body: (code) => `<p>Seu código para criar uma nova senha é <strong>${code}</strong>.</p><p>Ele vale por 1 hora. Se você não pediu, ignore este e-mail: sua senha continua a mesma.</p>`,
    },
  },
};

/** E-mails that only go out when the service asked for them, with its signature (RN-IDF-SENHA-008, DEC-353). */
const SIGNED_REQUEST: Readonly<Record<string, 'resend' | 'reset'>> = {
  CustomMessage_ResendCode: 'resend',
  CustomMessage_ForgotPassword: 'reset',
};

/** A resend or reset code that did not come through the service (and its code limit). */
export class UnsignedCodeRequestError extends Error {
  constructor() {
    super('Code requests go through the identity service.');
    this.name = 'UnsignedCodeRequestError';
  }
}

const CODE_KIND: Readonly<Record<string, CodeKind>> = {
  CustomMessage_SignUp: 'sign-up',
  CustomMessage_ResendCode: 'sign-up',
  CustomMessage_ForgotPassword: 'reset',
};

const localeOf = (attributes: UserAttributes): Locale => ((attributes.locale ?? '').toLowerCase().startsWith('pt') ? 'pt-BR' : 'en-US');

/**
 * Custom message: the code e-mails in the user's language (`locale` attribute). It is also the only hook on
 * `ForgotPassword` and `ResendConfirmationCode`, which have no other trigger: while the flag is off it fails, so no code
 * e-mail goes out even when Cognito is called directly (RN-IDF-SENHA-011). Test accounts get no e-mail at all. A resend
 * or reset code also needs the service's signature, so the code limit of RN-IDF-SENHA-008 holds for direct calls
 * (DEC-353); the sign-up code is already signed at the pre sign-up trigger.
 */
export const createCustomMessageHandler =
  (passwordSignIn: PasswordSignInGate = noPasswordSignIn.enabled, verifyCodeRequest: CodeRequestVerifier = async () => false) =>
  async (event: CustomMessageEvent) => {
    const kind = CODE_KIND[event.triggerSource];
    // AdminCreateUser (test accounts, message suppressed), attribute updates and others: Cognito's default.
    if (!kind) return event;
    if (isTestAccountEmail(event.request.userAttributes.email)) throw new ReservedEmailError();
    if (!(await passwordSignIn())) throw new PasswordSignInDisabledError();
    const signed = SIGNED_REQUEST[event.triggerSource];
    if (signed && !(await verifyCodeRequest(signed, normalized(event.request.userAttributes.email), event.request.clientMetadata))) {
      throw new UnsignedCodeRequestError();
    }
    const code = event.request.codeParameter;
    if (!code) throw new Error('missing code parameter');
    const text = CODE_EMAILS[localeOf(event.request.userAttributes)][kind];
    event.response = { ...event.response, emailSubject: text.subject, emailMessage: text.body(code) };
    return event;
  };
