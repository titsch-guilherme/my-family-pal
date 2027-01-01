import { describe, expect, it } from 'vitest';
import {
  createPreSignUpHandler,
  createPreTokenHandler,
  NotInvitedError,
  createCustomMessageHandler,
  createPreAuthenticationHandler,
  PasswordSignInDisabledError,
  AccountBlockedError,
  ReservedEmailError,
  AccountExistsError,
  TestAccountsDisabledError,
  UnsignedSignUpError,
  UnsignedCodeRequestError,
  type NativeUser,
  type PasswordSignIn,
  type UserDirectory,
  type PreSignUpEvent,
  type PreTokenEvent,
} from '../src/adapters/inbound/cognito/triggers.ts';
import { staticFlags } from '@mfp/service-kit/flags';
import { testAccountGate } from '../src/main/test-account-gate.ts';
import { codeRequestVerifier, passwordSignInGate, signUpVerifier } from '../src/main/password-sign-in.ts';
import { createHmac } from 'node:crypto';
import { SIGN_UP_ISSUED_AT, SIGN_UP_SIGNATURE, codeRequestSignaturePayload } from '@mfp/contracts';
import { signSignUp, verifySignUpSignature } from '../src/main/sign-up-signature.ts';
import { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';

// What Cognito puts in the attributes of a Google user (its `identities`).
const GOOGLE_IDENTITIES = '[{"providerName":"Google","userId":"1234567890"}]';
const open = async () => undefined;
const only = (...emails: string[]) => async () => new Set(emails);

const signUp = (email: string): PreSignUpEvent => ({
  triggerSource: 'PreSignUp_ExternalProvider',
  request: { userAttributes: { email } },
  response: {},
});
const token = (sub: string, email = 'ana@example.com'): PreTokenEvent => ({
  triggerSource: 'TokenGeneration_HostedAuth',
  request: { userAttributes: { sub, email, name: 'Ana Lima', picture: 'https://example.com/a.png', identities: GOOGLE_IDENTITIES } },
  response: {},
});

const seeded = () => {
  const views = new MemoryReadModel();
  views.users.set('u-ana', { userId: 'u-ana', email: 'ana@example.com', displayName: 'Ana', termsAcceptedVersion: 'v1', familyId: 'f-1', memberId: 'm-ana', version: 1 });
  views.users.set('u-rui', { userId: 'u-rui', email: 'rui@example.com', displayName: 'Rui', termsAcceptedVersion: 'v1', familyId: 'f-1', memberId: 'm-rui', version: 1 });
  views.users.set('u-theo', { userId: 'u-theo', email: 'theo@example.com', displayName: 'Theo', termsAcceptedVersion: 'v1', familyId: 'f-1', memberId: 'm-theo', version: 1 });
  views.families.set('f-1', {
    familyId: 'f-1',
    name: 'Família Lima',
    version: 3,
    invites: [],
    members: [
      { memberId: 'm-ana', displayName: 'Ana', kind: 'adult', role: 'admin', status: 'active', accountLink: 'none', userId: 'u-ana', createdAt: '2026-12-01T00:00:00Z' },
      { memberId: 'm-rui', displayName: 'Rui', kind: 'adult', role: 'member', status: 'active', accountLink: 'none', userId: 'u-rui', createdAt: '2026-12-01T00:00:00Z' },
      { memberId: 'm-theo', displayName: 'Theo', kind: 'dependent', role: null, status: 'active', accountLink: 'linked', userId: 'u-theo', createdAt: '2026-12-01T00:00:00Z' },
      { memberId: 'm-bia', displayName: 'Bia', kind: 'dependent', role: null, status: 'active', accountLink: 'none', createdAt: '2026-12-01T00:00:00Z' },
    ],
  });
  return views;
};

const claimsOf = (event: PreTokenEvent) => event.response.claimsAndScopeOverrideDetails?.accessTokenGeneration?.claimsToAddOrOverride;

describe('Cognito triggers (ADR-0015)', () => {
  it('pre sign-up lets in any account without an allowlist and only invited ones with it (PQ-073)', async () => {
    await expect(createPreSignUpHandler(open)(signUp('x@example.com'))).resolves.toBeTruthy();
    await expect(createPreSignUpHandler(only('ana@example.com'))(signUp('Ana@Example.com'))).resolves.toBeTruthy();
    await expect(createPreSignUpHandler(only('ana@example.com'))(signUp('x@example.com'))).rejects.toBeInstanceOf(NotInvitedError);
  });

  it('pre sign-up refuses accounts that do not come from Google', async () => {
    // Without product password sign-in (the default), a self sign-up is refused.
    await expect(createPreSignUpHandler(open)({ ...signUp('ana@example.com'), triggerSource: 'PreSignUp_SignUp' })).rejects.toBeInstanceOf(PasswordSignInDisabledError);
  });

  it('pre token adds uid, the admin membership, the dependents and the Google profile', async () => {
    const claims = claimsOf(await createPreTokenHandler(seeded(), open)(token('u-ana')));
    expect(claims).toEqual({
      'mfp:uid': 'u-ana',
      'mfp:memberships': 'f-1:admin',
      'mfp:guardian_of': 'm-theo m-bia',
      email: 'ana@example.com',
      name: 'Ana Lima',
      picture: 'https://example.com/a.png',
    });
  });

  it.each([['a member', 'u-ana', 'ana@example.com'], ['a new account', 'u-new', 'new@example.com']])('pre token gives %s the scope of the assistant (ADR-0015)', async (_who, sub, email) => {
    const { response } = await createPreTokenHandler(seeded(), open)(token(sub, email));
    expect(response.claimsAndScopeOverrideDetails?.accessTokenGeneration?.scopesToAdd).toEqual(['mfp-agent/chat']);
  });

  it('an adult member is guardian of every dependent too (RN-IDF-MEMBRO-004, DIV-015)', async () => {
    const claims = claimsOf(await createPreTokenHandler(seeded(), open)(token('u-rui', 'rui@example.com')));
    expect(claims?.['mfp:memberships']).toBe('f-1:member');
    expect(claims?.['mfp:guardian_of']).toBe('m-theo m-bia');
  });

  it('a dependent with a linked account gets the dependent membership and no guardianship', async () => {
    const claims = claimsOf(await createPreTokenHandler(seeded(), open)(token('u-theo', 'theo@example.com')));
    expect(claims?.['mfp:memberships']).toBe('f-1:dependent');
    expect(claims?.['mfp:guardian_of']).toBe('');
  });

  it('a new account (no user yet) gets only the uid, so it can accept the terms', async () => {
    const claims = claimsOf(await createPreTokenHandler(new MemoryReadModel(), open)(token('u-new', 'new@example.com')));
    expect(claims?.['mfp:uid']).toBe('u-new');
    expect(claims?.['mfp:memberships']).toBe('');
  });

  it('pre token refuses an e-mail removed from the allowlist (fail closed)', async () => {
    await expect(createPreTokenHandler(seeded(), only('other@example.com'))(token('u-ana'))).rejects.toBeInstanceOf(NotInvitedError);
  });
});

// RF-IDF-TESTE-002 (entrar com e-mail e senha) e RF-IDF-TESTE-003 (a recusa vale no servidor): ADR-0066.
describe('Cognito triggers: E2E test accounts (RF-IDF-TESTE-002, RF-IDF-TESTE-003)', () => {
  const TEST_EMAIL = 'e2e-01j0000000000000000000abcd@e2e.my-family-pal.test';
  const on = async () => true;
  const off = async () => false;
  const adminCreate = (email: string, extra: Record<string, string> = {}): PreSignUpEvent => ({
    triggerSource: 'PreSignUp_AdminCreateUser',
    request: { userAttributes: { email, ...extra } },
    response: {},
  });
  const passwordToken = (sub: string, email: string, extra: Record<string, string> = {}): PreTokenEvent => ({
    triggerSource: 'TokenGeneration_Authentication',
    request: { userAttributes: { sub, email, name: 'Conta de Teste', ...extra } },
    response: {},
  });

  it('pre sign-up accepts a server-created account of the reserved domain only while test accounts are on', async () => {
    await expect(createPreSignUpHandler(only('ana@example.com'), on)(adminCreate(TEST_EMAIL))).resolves.toBeTruthy();
    await expect(createPreSignUpHandler(only('ana@example.com'), off)(adminCreate(TEST_EMAIL))).rejects.toBeInstanceOf(TestAccountsDisabledError);
    // Default (prod and every environment without the capability): refused.
    await expect(createPreSignUpHandler(open)(adminCreate(TEST_EMAIL))).rejects.toBeInstanceOf(TestAccountsDisabledError);
  });

  it('pre sign-up still refuses a password account outside the reserved domain, and self sign-up in it', async () => {
    await expect(createPreSignUpHandler(open, on)(adminCreate('ana@example.com'))).rejects.toThrow(/Only test accounts/);
    await expect(createPreSignUpHandler(open, on)({ ...adminCreate(TEST_EMAIL), triggerSource: 'PreSignUp_SignUp' })).rejects.toBeInstanceOf(ReservedEmailError);
  });

  it('pre token issues the usual claims to a test account, without the allowlist, while test accounts are on', async () => {
    const claims = claimsOf(await createPreTokenHandler(new MemoryReadModel(), only('ana@example.com'), on)(passwordToken('u-test', TEST_EMAIL)));
    expect(claims).toEqual({ 'mfp:uid': 'u-test', 'mfp:memberships': '', 'mfp:guardian_of': '', email: TEST_EMAIL, name: 'Conta de Teste' });
  });

  it('pre token refuses a test account when test accounts are off, on sign-in and on refresh (RN-IDF-TESTE-009)', async () => {
    for (const triggerSource of ['TokenGeneration_Authentication', 'TokenGeneration_RefreshTokens']) {
      await expect(createPreTokenHandler(new MemoryReadModel(), open, off)({ ...passwordToken('u-test', TEST_EMAIL), triggerSource })).rejects.toBeInstanceOf(
        TestAccountsDisabledError,
      );
    }
    await expect(createPreTokenHandler(new MemoryReadModel(), open)(passwordToken('u-test', TEST_EMAIL))).rejects.toBeInstanceOf(TestAccountsDisabledError);
  });

  it('a Google account never passes as a test account: it stays under the allowlist', async () => {
    const federated = { identities: '[{"providerName":"Google"}]' };
    await expect(createPreTokenHandler(new MemoryReadModel(), only('ana@example.com'), on)(passwordToken('u-x', TEST_EMAIL, federated))).rejects.toBeInstanceOf(NotInvitedError);
    // And turning test accounts off does not touch Google accounts.
    await expect(createPreTokenHandler(seeded(), open, off)(token('u-ana'))).resolves.toBeTruthy();
  });

  it('the gate is closed in prod and where the infrastructure did not turn it on, whatever the flag says', async () => {
    const flagOn = staticFlags({ 'auth.password-sign-in.enabled': true });
    expect(await testAccountGate({ SERVICE_ENV: 'prod', TEST_ACCOUNTS: 'enabled' }, flagOn)()).toBe(false);
    expect(await testAccountGate({ SERVICE_ENV: 'dev' }, flagOn)()).toBe(false);
    expect(await testAccountGate({ SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled' }, flagOn)()).toBe(true);
    expect(await testAccountGate({ SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled' }, staticFlags())()).toBe(false);
    // No AppConfig configured: every flag is off (safe default).
    expect(await testAccountGate({ SERVICE_ENV: 'dev', TEST_ACCOUNTS: 'enabled' })()).toBe(false);
  });
});

// Product e-mail and password sign-in (ADR-0071): RF-IDF-SENHA-001 (self sign-up), RF-IDF-SENHA-008 (same e-mail with
// Google), RF-IDF-SENHA-009 (toggle on the server) and RF-IDF-TESTE-003 (the reserved domain only through the API).
describe('Cognito triggers: e-mail and password sign-in (RF-IDF-SENHA-001, -008, -009; RF-IDF-TESTE-003)', () => {
  const KEY = 'k'.repeat(64);
  const NOW = new Date('2026-12-14T03:00:00Z');
  const on = async () => true;
  const off = async () => false;

  class FakeDirectory implements UserDirectory {
    readonly users = new Map<string, NativeUser & { email: string }>();
    readonly links: [string, string][] = [];
    readonly deleted: string[] = [];
    async findNativeByEmail(_pool: string, email: string) {
      return [...this.users.values()].find((u) => u.email === email);
    }
    async linkGoogle(_pool: string, username: string, subject: string) {
      this.links.push([username, subject]);
    }
    async deleteUser(_pool: string, username: string) {
      this.deleted.push(username);
      this.users.delete(username);
    }
    readonly googleEmails = new Set<string>();
    async hasAccount(_pool: string, email: string) {
      return this.googleEmails.has(email) || [...this.users.values()].some((u) => u.email === email);
    }
  }

  const password = (enabled = on, directory: UserDirectory = new FakeDirectory()): PasswordSignIn => ({
    enabled,
    verifySignUp: async (email, metadata) => verifySignUpSignature(KEY, email, metadata, NOW),
    directory,
  });
  const selfSignUp = (email: string, metadata?: Record<string, string>): PreSignUpEvent => ({
    triggerSource: 'PreSignUp_SignUp',
    userPoolId: 'us-east-1_pool',
    userName: 'b1f2c3d4-0000-4000-8000-000000000001',
    request: { userAttributes: { email }, ...(metadata ? { clientMetadata: metadata } : {}) },
    response: {},
  });
  const google = (email: string, verified = 'true'): PreSignUpEvent => ({
    triggerSource: 'PreSignUp_ExternalProvider',
    userPoolId: 'us-east-1_pool',
    userName: 'Google_1234567890',
    request: { userAttributes: { email, email_verified: verified } },
    response: {},
  });
  const passwordToken = (extra: Record<string, string> = {}): PreTokenEvent => ({
    triggerSource: 'TokenGeneration_RefreshTokens',
    request: { userAttributes: { sub: 'u-pw', email: 'pw@example.com', ...extra } },
    response: {},
  });

  it('(RF-IDF-SENHA-001) C02 accepts a self sign-up signed by the service while the flag is on, without confirming it', async () => {
    const event = await createPreSignUpHandler(open, off, password())(selfSignUp('Ana@Example.com', signSignUp(KEY, 'ana@example.com', NOW)));
    expect(event.response.autoConfirmUser).toBeUndefined();
    expect(event.response.autoVerifyEmail).toBeUndefined();
  });

  it('(RF-IDF-SENHA-009) C02 refuses a self sign-up while the flag is off', async () => {
    const signed = signSignUp(KEY, 'ana@example.com', NOW);
    await expect(createPreSignUpHandler(open, off, password(off))(selfSignUp('ana@example.com', signed))).rejects.toBeInstanceOf(PasswordSignInDisabledError);
  });

  it('(RF-IDF-SENHA-005) C06 refuses a sign-up that did not go through the service (no, stale, or another e-mail signature)', async () => {
    const handler = createPreSignUpHandler(open, off, password());
    await expect(handler(selfSignUp('ana@example.com'))).rejects.toBeInstanceOf(UnsignedSignUpError);
    await expect(handler(selfSignUp('ana@example.com', signSignUp(KEY, 'ana@example.com', new Date(NOW.getTime() - 6 * 60_000))))).rejects.toBeInstanceOf(UnsignedSignUpError);
    await expect(handler(selfSignUp('ana@example.com', signSignUp(KEY, 'rui@example.com', NOW)))).rejects.toBeInstanceOf(UnsignedSignUpError);
    await expect(handler(selfSignUp('ana@example.com', signSignUp('other-key', 'ana@example.com', NOW)))).rejects.toBeInstanceOf(UnsignedSignUpError);
  });

  it('(RF-IDF-SENHA-001) C09 in dev, only invited e-mails sign up', async () => {
    const handler = createPreSignUpHandler(only('ana@example.com'), off, password());
    await expect(handler(selfSignUp('ana@example.com', signSignUp(KEY, 'ana@example.com', NOW)))).resolves.toBeTruthy();
    await expect(handler(selfSignUp('x@example.com', signSignUp(KEY, 'x@example.com', NOW)))).rejects.toBeInstanceOf(NotInvitedError);
  });

  it('(RF-IDF-SENHA-001) C10 (RF-IDF-TESTE-003) C04 refuses the reserved test domain on self sign-up, even signed', async () => {
    const email = 'e2e-01j0000000000000000000abcd@e2e.my-family-pal.test';
    await expect(createPreSignUpHandler(open, on, password())(selfSignUp(email, signSignUp(KEY, email, NOW)))).rejects.toBeInstanceOf(ReservedEmailError);
  });

  it('(RF-IDF-SENHA-008) C01 links the first Google sign-in to the confirmed password user of the same e-mail', async () => {
    const directory = new FakeDirectory();
    directory.users.set('native-ana', { username: 'native-ana', confirmed: true, email: 'ana@example.com' });
    await createPreSignUpHandler(open, off, password(off, directory))(google('Ana@Example.com'));
    expect(directory.links).toEqual([['native-ana', '1234567890']]);
    expect(directory.deleted).toEqual([]);
  });

  it('(RF-IDF-SENHA-008) C02 discards an unconfirmed password sign-up when the Google owner arrives', async () => {
    const directory = new FakeDirectory();
    directory.users.set('native-ana', { username: 'native-ana', confirmed: false, email: 'ana@example.com' });
    await createPreSignUpHandler(open, off, password(on, directory))(google('ana@example.com'));
    expect(directory.links).toEqual([]);
    expect(directory.deleted).toEqual(['native-ana']);
  });

  it('(RF-IDF-SENHA-008) never links an e-mail Google did not verify, nor a Google sign-in without a native user', async () => {
    const directory = new FakeDirectory();
    directory.users.set('native-ana', { username: 'native-ana', confirmed: true, email: 'ana@example.com' });
    await createPreSignUpHandler(open, off, password(on, directory))(google('ana@example.com', 'false'));
    await createPreSignUpHandler(open, off, password(on, directory))(google('rui@example.com'));
    expect(directory.links).toEqual([]);
    expect(directory.deleted).toEqual([]);
  });

  it('(RF-IDF-SENHA-009) C02 ends sign-in and refresh of a password-only user while the flag is off', async () => {
    await expect(createPreTokenHandler(new MemoryReadModel(), open, off, off)(passwordToken())).rejects.toBeInstanceOf(PasswordSignInDisabledError);
    const claims = claimsOf(await createPreTokenHandler(new MemoryReadModel(), open, off, on)(passwordToken()));
    expect(claims?.['mfp:uid']).toBe('u-pw');
    // Default (no gate given): off.
    await expect(createPreTokenHandler(new MemoryReadModel(), open)(passwordToken())).rejects.toBeInstanceOf(PasswordSignInDisabledError);
  });

  it('(RF-IDF-SENHA-009) C05 a Google user, linked or not, is not affected by the flag', async () => {
    const linked = { identities: '[{"providerName":"Google"}]' };
    await expect(createPreTokenHandler(new MemoryReadModel(), open, off, off)(passwordToken(linked))).resolves.toBeTruthy();
    await expect(createPreTokenHandler(seeded(), open, off, off)(token('u-ana'))).resolves.toBeTruthy();
  });

  it('(RF-IDF-SENHA-009) C02 the gate reads the AppConfig flag and fails closed', async () => {
    expect(await passwordSignInGate({}, staticFlags({ 'auth.password-sign-in.enabled': true }))()).toBe(true);
    expect(await passwordSignInGate({}, staticFlags({}))()).toBe(false);
    expect(await passwordSignInGate({})()).toBe(false);
  });

  it('the verifier reads the key once and refuses everything without one', async () => {
    let reads = 0;
    const verify = signUpVerifier(async () => {
      reads += 1;
      return KEY;
    }, () => NOW);
    const signed = signSignUp(KEY, 'ana@example.com', NOW);
    expect(await verify('ana@example.com', signed)).toBe(true);
    expect(await verify('ana@example.com', signed)).toBe(true);
    expect(reads).toBe(1);
    expect(await signUpVerifier(undefined)('ana@example.com', signed)).toBe(false);
  });
});

// Review of PR 124: the flag must also close the password path of linked users and the code e-mails of
// ForgotPassword and ResendConfirmationCode called directly on Cognito (RN-IDF-SENHA-011).
describe('Cognito triggers: the flag closes every password path (RF-IDF-SENHA-009, RF-IDF-SENHA-002)', () => {
  const on = async () => true;
  const off = async () => false;
  const TEST_EMAIL = 'e2e-01j0000000000000000000abcd@e2e.my-family-pal.test';
  const preAuth = (email: string, extra: Record<string, string> = {}) => ({
    triggerSource: 'PreAuthentication_Authentication',
    request: { userAttributes: { email, ...extra } },
    response: {},
  });
  const message = (triggerSource: string, email: string, locale?: string) => ({
    triggerSource,
    request: { userAttributes: { email, ...(locale ? { locale } : {}) }, codeParameter: '{####}' },
    response: {},
  });

  it('(RF-IDF-SENHA-009) C02 pre authentication refuses a password sign-in while the flag is off, a user linked to Google included', async () => {
    const linked = { identities: '[{"providerName":"Google"}]' };
    await expect(createPreAuthenticationHandler(off, off)(preAuth('ana@example.com', linked))).rejects.toBeInstanceOf(PasswordSignInDisabledError);
    await expect(createPreAuthenticationHandler(off, off)(preAuth('ana@example.com'))).rejects.toBeInstanceOf(PasswordSignInDisabledError);
    await expect(createPreAuthenticationHandler(off, on)(preAuth('ana@example.com', linked))).resolves.toBeTruthy();
    // Default: off.
    await expect(createPreAuthenticationHandler()(preAuth('ana@example.com'))).rejects.toBeInstanceOf(PasswordSignInDisabledError);
  });

  it('(RF-IDF-AUTH-003) C02 pre authentication lets a returning Google user in while the password flag is off', async () => {
    const google = {
      triggerSource: 'PreAuthentication_Authentication',
      userName: 'Google_112034479279914269108',
      request: { userAttributes: { email: 'ana@example.com', 'cognito:user_status': 'EXTERNAL_PROVIDER', identities: '[{"providerName":"Google"}]' } },
      response: {},
    };
    await expect(createPreAuthenticationHandler(off, off)(google)).resolves.toBeTruthy();
    await expect(createPreAuthenticationHandler()(google)).resolves.toBeTruthy();
    // Only the user name tells it apart when the status is missing.
    await expect(createPreAuthenticationHandler(off, off)({ ...google, request: { userAttributes: { email: 'ana@example.com' } } })).resolves.toBeTruthy();
  });

  it('(RF-IDF-TESTE-003) C03 pre authentication holds test accounts to their own gate', async () => {
    await expect(createPreAuthenticationHandler(on, off)(preAuth(TEST_EMAIL))).resolves.toBeTruthy();
    await expect(createPreAuthenticationHandler(off, on)(preAuth(TEST_EMAIL))).rejects.toBeInstanceOf(TestAccountsDisabledError);
  });

  it('(RF-IDF-SENHA-009) C02 no code e-mail while the flag is off, even for ForgotPassword or a resend called directly', async () => {
    for (const source of ['CustomMessage_SignUp', 'CustomMessage_ResendCode', 'CustomMessage_ForgotPassword']) {
      await expect(createCustomMessageHandler(off)(message(source, 'ana@example.com'))).rejects.toBeInstanceOf(PasswordSignInDisabledError);
    }
  });

  it('(RF-IDF-SENHA-002) C01 the code e-mail goes in the language of the account, with the code placeholder', async () => {
    const pt = await createCustomMessageHandler(on)(message('CustomMessage_SignUp', 'ana@example.com', 'pt-BR'));
    expect(pt.response.emailSubject).toBe('Seu código do My Family Pal');
    expect(pt.response.emailMessage).toContain('{####}');
    expect(pt.response.emailMessage).toContain('24 horas');
    const en = await createCustomMessageHandler(on, async () => true)(message('CustomMessage_ForgotPassword', 'ana@example.com'));
    expect(en.response.emailSubject).toBe('Reset your My Family Pal password');
    expect(en.response.emailMessage).toContain('1 hour');
  });

  it('(RF-IDF-SENHA-006) C05 a resend or reset code only goes out when the service asked for it, so its code limit holds (DEC-353)', async () => {
    const key = 'k'.repeat(64);
    const now = new Date('2026-12-14T12:00:00Z');
    const verify = codeRequestVerifier(async () => key, () => now);
    const signed = (kind: 'resend' | 'reset', email: string, at = now) => {
      const issuedAt = String(at.getTime());
      return { [SIGN_UP_ISSUED_AT]: issuedAt, [SIGN_UP_SIGNATURE]: createHmac('sha256', key).update(codeRequestSignaturePayload(kind, email, issuedAt)).digest('base64url') };
    };
    const withMetadata = (source: string, email: string, clientMetadata?: Record<string, string>) => ({
      ...message(source, email),
      request: { ...message(source, email).request, ...(clientMetadata ? { clientMetadata } : {}) },
    });
    const handler = createCustomMessageHandler(on, verify);
    // Direct calls to Cognito with the public client id: no signature, or a signature for something else.
    await expect(handler(withMetadata('CustomMessage_ForgotPassword', 'ana@example.com'))).rejects.toBeInstanceOf(UnsignedCodeRequestError);
    await expect(handler(withMetadata('CustomMessage_ResendCode', 'ana@example.com', signed('reset', 'ana@example.com')))).rejects.toBeInstanceOf(UnsignedCodeRequestError);
    await expect(handler(withMetadata('CustomMessage_ForgotPassword', 'ana@example.com', signed('reset', 'rui@example.com')))).rejects.toBeInstanceOf(UnsignedCodeRequestError);
    const stale = signed('reset', 'ana@example.com', new Date(now.getTime() - 10 * 60_000));
    await expect(handler(withMetadata('CustomMessage_ForgotPassword', 'ana@example.com', stale))).rejects.toBeInstanceOf(UnsignedCodeRequestError);
    // Through the service.
    await expect(handler(withMetadata('CustomMessage_ForgotPassword', 'Ana@Example.com', signed('reset', 'ana@example.com')))).resolves.toBeTruthy();
    await expect(handler(withMetadata('CustomMessage_ResendCode', 'ana@example.com', signed('resend', 'ana@example.com')))).resolves.toBeTruthy();
    // The sign-up code is already signed at pre sign-up; the default verifier refuses every request.
    await expect(handler(withMetadata('CustomMessage_SignUp', 'ana@example.com'))).resolves.toBeTruthy();
    await expect(createCustomMessageHandler(on)(withMetadata('CustomMessage_ResendCode', 'ana@example.com', signed('resend', 'ana@example.com')))).rejects.toBeInstanceOf(UnsignedCodeRequestError);
  });

  it('leaves other messages to Cognito and sends nothing to the reserved test domain', async () => {
    const admin = message('CustomMessage_AdminCreateUser', TEST_EMAIL);
    await expect(createCustomMessageHandler(off)(admin)).resolves.toEqual(admin);
    await expect(createCustomMessageHandler(on)(message('CustomMessage_ForgotPassword', TEST_EMAIL))).rejects.toBeInstanceOf(ReservedEmailError);
  });
});

// Review of PR 128 (RN-IDF-SENHA-010): no second user for an e-mail that already has an account.
describe('Cognito triggers: one account per e-mail (RF-IDF-SENHA-001, RF-IDF-SENHA-008)', () => {
  const KEY = 'k'.repeat(64);
  const NOW = new Date('2026-12-14T03:00:00Z');
  const directory = (seed: { google?: string[]; native?: { email: string; confirmed: boolean }[] } = {}): UserDirectory & { has: string[] } => {
    const has: string[] = [];
    return {
      has,
      findNativeByEmail: async () => undefined,
      linkGoogle: async () => undefined,
      deleteUser: async () => undefined,
      hasAccount: async (pool: string, email: string) => {
        has.push(`${pool}:${email}`);
        return (seed.google ?? []).includes(email) || (seed.native ?? []).some((u) => u.email === email);
      },
    };
  };
  const signUp = (email: string, userPoolId: string | null = 'us-east-1_pool'): PreSignUpEvent => ({
    triggerSource: 'PreSignUp_SignUp',
    ...(userPoolId ? { userPoolId } : {}),
    userName: 'b1f2c3d4-0000-4000-8000-000000000001',
    request: { userAttributes: { email }, clientMetadata: signSignUp(KEY, email, NOW) },
    response: {},
  });
  const handler = (dir: UserDirectory) =>
    createPreSignUpHandler(open, async () => false, {
      enabled: async () => true,
      verifySignUp: async (email, metadata) => verifySignUpSignature(KEY, email, metadata, NOW),
      directory: dir,
    });

  it('(RF-IDF-SENHA-008) C03 an e-mail that already signs in with Google gets no password user', async () => {
    const dir = directory({ google: ['ana@example.com'] });
    await expect(handler(dir)(signUp('ana@example.com'))).rejects.toBeInstanceOf(AccountExistsError);
    expect(dir.has).toEqual(['us-east-1_pool:ana@example.com']);
  });

  it('(RF-IDF-SENHA-001) C04 an e-mail with a password user, confirmed or not, gets no second one', async () => {
    await expect(handler(directory({ native: [{ email: 'ana@example.com', confirmed: false }] }))(signUp('ana@example.com'))).rejects.toBeInstanceOf(AccountExistsError);
  });

  it('a new e-mail goes on; without the pool id nothing is created', async () => {
    await expect(handler(directory())(signUp('rui@example.com'))).resolves.toBeTruthy();
    await expect(handler(directory())(signUp('rui@example.com', null))).rejects.toBeInstanceOf(AccountExistsError);
  });
});

describe('What the apps read of a refusal', () => {
  // Cognito gives the app only the text of the error, and the app tells by it whether the session is over or the trigger
  // failed (DIV-2785). Changing one of these texts asks for a change in `TokenEndpointUnavailableException.kt`,
  // `AccountBlockedException.kt`, `Cognito.swift` and in the apps already installed.
  it.each([
    [new TestAccountsDisabledError(), 'Test accounts are disabled in this environment.'],
    [new PasswordSignInDisabledError(), 'E-mail and password sign-in is disabled in this environment.'],
    [new NotInvitedError(), 'This Google account was not invited to this environment.'],
    [new AccountBlockedError(), 'The account is blocked.'],
  ])('[RF-IDF-AUTH-006] C02 keeps the text of %s (DIV-2778)', (error, text) => {
    expect(error.message).toBe(text);
  });
});
