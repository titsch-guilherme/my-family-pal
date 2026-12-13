import { describe, expect, it } from 'vitest';
import {
  createPreSignUpHandler,
  createPreTokenHandler,
  NotInvitedError,
  TestAccountsDisabledError,
  type PreSignUpEvent,
  type PreTokenEvent,
} from '../src/adapters/inbound/cognito/triggers.ts';
import { staticFlags } from '@mfp/service-kit/flags';
import { testAccountGate } from '../src/main/test-account-gate.ts';
import { MemoryReadModel } from '../src/adapters/outbound/memory/memory-read-model.ts';

const open = async () => undefined;
const only = (...emails: string[]) => async () => new Set(emails);

const signUp = (email: string): PreSignUpEvent => ({
  triggerSource: 'PreSignUp_ExternalProvider',
  request: { userAttributes: { email } },
  response: {},
});
const token = (sub: string, email = 'ana@example.com'): PreTokenEvent => ({
  triggerSource: 'TokenGeneration_HostedAuth',
  request: { userAttributes: { sub, email, name: 'Ana Lima', picture: 'https://example.com/a.png' } },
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
    await expect(createPreSignUpHandler(open)({ ...signUp('ana@example.com'), triggerSource: 'PreSignUp_SignUp' })).rejects.toThrow(/Only Google/);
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
    await expect(createPreSignUpHandler(open, on)(adminCreate('ana@example.com'))).rejects.toThrow(/Only Google/);
    await expect(createPreSignUpHandler(open, on)({ ...adminCreate(TEST_EMAIL), triggerSource: 'PreSignUp_SignUp' })).rejects.toThrow(/Only Google/);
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
