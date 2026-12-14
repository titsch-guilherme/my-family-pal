import { FLAG_PASSWORD_SIGN_IN, codeRequestSignaturePayload } from '@mfp/contracts';
import { flagsFromEnvironment, type FlagClient, type FlagEnvironment } from '@mfp/service-kit/flags';
import type { CodeRequestVerifier, PasswordSignInGate, SignUpVerifier } from '../adapters/inbound/cognito/triggers.ts';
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

/** Reads the key once and keeps it in memory; a failed read is retried on the next call. */
const cachedKey = (readKey: () => Promise<string>): (() => Promise<string>) => {
  let key: Promise<string> | undefined;
  return () => {
    key ??= readKey().catch((error: unknown) => {
      key = undefined;
      throw error;
    });
    return key;
  };
};

/** Verifies the service's signature with the key read once (and kept in memory) from Secrets Manager. */
export const signUpVerifier = (readKey: (() => Promise<string>) | undefined, now: () => Date = () => new Date()): SignUpVerifier => {
  if (!readKey) return async () => false;
  const key = cachedKey(readKey);
  return async (email, metadata) => verifySignUpSignature(await key(), email, metadata, now());
};

/** Same key, for the resend and reset code e-mails the service asked for (DEC-353). */
export const codeRequestVerifier = (readKey: (() => Promise<string>) | undefined, now: () => Date = () => new Date()): CodeRequestVerifier => {
  if (!readKey) return async () => false;
  const key = cachedKey(readKey);
  return async (kind, email, metadata) =>
    verifySignUpSignature(await key(), email, metadata, now(), (address, issuedAt) => codeRequestSignaturePayload(kind, address, issuedAt));
};
