import { describe, expect, it } from 'vitest';
import type { CognitoIdentityProviderClient } from '@aws-sdk/client-cognito-identity-provider';
import { CognitoUserDirectory } from '../src/adapters/outbound/cognito/cognito-user-directory.ts';

type PoolUser = { Username: string; UserStatus: string; Attributes?: { Name: string; Value: string }[] };
const directory = (users: PoolUser[]) =>
  new CognitoUserDirectory({ send: async () => ({ Users: users }) } as unknown as CognitoIdentityProviderClient);
const verified = (value: string) => [{ Name: 'email_verified', Value: value }];

describe('Cognito user directory of the pre sign-up trigger (RN-IDF-SENHA-009)', () => {
  it('(RF-IDF-SENHA-008) returns a confirmed native user with a verified e-mail, to be linked', async () => {
    const found = await directory([{ Username: 'u-1', UserStatus: 'CONFIRMED', Attributes: verified('true') }]).findNativeByEmail('pool', 'ana@example.test');
    expect(found).toEqual({ username: 'u-1', confirmed: true });
  });

  it('(RF-IDF-SENHA-008) returns an unconfirmed native user, to be discarded', async () => {
    const found = await directory([{ Username: 'u-2', UserStatus: 'UNCONFIRMED' }]).findNativeByEmail('pool', 'ana@example.test');
    expect(found).toEqual({ username: 'u-2', confirmed: false });
  });

  it('(RF-IDF-SENHA-008) ignores a confirmed user whose e-mail is not verified: it is neither linked nor deleted', async () => {
    const found = await directory([{ Username: 'u-3', UserStatus: 'CONFIRMED', Attributes: verified('false') }]).findNativeByEmail('pool', 'ana@example.test');
    expect(found).toBeUndefined();
  });

  it('never returns a federated user', async () => {
    const found = await directory([{ Username: 'Google_1', UserStatus: 'EXTERNAL_PROVIDER', Attributes: verified('true') }]).findNativeByEmail('pool', 'ana@example.test');
    expect(found).toBeUndefined();
  });
});
