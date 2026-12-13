import { FLAG_PASSWORD_SIGN_IN } from '@mfp/contracts';
import { flagsFromEnvironment, type FlagClient, type FlagEnvironment } from '@mfp/service-kit/flags';
import { noTestAccounts, type TestAccountGate } from '../adapters/inbound/cognito/triggers.ts';

/**
 * E2E test accounts (ADR-0066, RN-IDF-TESTE-004/009): refused in prod before anything is read, refused where the
 * infrastructure did not turn them on (`TEST_ACCOUNTS=enabled`), and otherwise decided by the AppConfig flag
 * `auth.password-sign-in.enabled` (unreadable = refused).
 */
export const testAccountGate = (
  vars: FlagEnvironment & { readonly SERVICE_ENV?: string | undefined; readonly TEST_ACCOUNTS?: string | undefined },
  flags?: FlagClient,
): TestAccountGate => {
  if (vars.SERVICE_ENV === 'prod' || vars.TEST_ACCOUNTS !== 'enabled') return noTestAccounts;
  const client =
    flags ?? flagsFromEnvironment(vars, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) })));
  return () => client.isEnabled(FLAG_PASSWORD_SIGN_IN, false);
};
