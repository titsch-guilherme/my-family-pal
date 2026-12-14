import { FLAG_PASSWORD_SIGN_IN } from '@mfp/contracts';
import { flagsFromEnvironment, type FlagClient, type FlagEnvironment } from '@mfp/service-kit/flags';
import type { PasswordSignInGate, SignUpVerifier } from '../adapters/inbound/cognito/triggers.ts';
import { verifySignUpSignature } from './sign-up-signature.ts';

/**
 * Product password sign-in (ADR-0071, RN-IDF-SENHA-011): decided by the AppConfig flag `auth.password-sign-in.enabled`
 * in every environment; unreadable or not configured = off.
 */
export const passwordSignInGate = (vars: FlagEnvironment, flags?: FlagClient): PasswordSignInGate => {
  const client =
    flags ?? flagsFromEnvironment(vars, (error) => console.error(JSON.stringify({ level: 'error', msg: 'feature flags unreadable', error: String(error) })));
  return () => client.isEnabled(FLAG_PASSWORD_SIGN_IN, false);
};

/** Verifies the service's signature with the key read once (and kept in memory) from Secrets Manager. */
export const signUpVerifier = (readKey: (() => Promise<string>) | undefined, now: () => Date = () => new Date()): SignUpVerifier => {
  if (!readKey) return async () => false;
  let key: Promise<string> | undefined;
  return async (email, metadata) => {
    key ??= readKey().catch((error: unknown) => {
      key = undefined;
      throw error;
    });
    return verifySignUpSignature(await key, email, metadata, now());
  };
};
