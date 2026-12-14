// Signature of a product self sign-up (ADR-0071, section 3). The identity service signs the e-mail before it calls
// Cognito `SignUp`, and the pre sign-up trigger refuses a sign-up without a fresh, valid signature: calling Cognito
// directly with the public app client id does not skip the service's password rules.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { SIGN_UP_ISSUED_AT, SIGN_UP_SIGNATURE, SIGN_UP_SIGNATURE_TTL_MS, signUpSignaturePayload } from '@mfp/contracts';

/** What is signed for an e-mail at a given time; sign-up by default, a code request otherwise. */
export type SignedPayload = (email: string, issuedAt: string) => string;

export { SIGN_UP_ISSUED_AT, SIGN_UP_SIGNATURE, SIGN_UP_SIGNATURE_TTL_MS };

const mac = (key: string, email: string, issuedAt: string, payload: SignedPayload = signUpSignaturePayload): string =>
  createHmac('sha256', key).update(payload(email, issuedAt)).digest('base64url');

/** Client metadata the service sends with `SignUp`. */
export const signSignUp = (key: string, email: string, now: Date): Record<string, string> => {
  const issuedAt = String(now.getTime());
  return { [SIGN_UP_ISSUED_AT]: issuedAt, [SIGN_UP_SIGNATURE]: mac(key, email, issuedAt) };
};

export const verifySignUpSignature = (
  key: string,
  email: string,
  metadata: Readonly<Record<string, string>> | undefined,
  now: Date,
  payload: SignedPayload = signUpSignaturePayload,
): boolean => {
  const issuedAt = metadata?.[SIGN_UP_ISSUED_AT];
  const signature = metadata?.[SIGN_UP_SIGNATURE];
  if (!key || !issuedAt || !signature || !/^\d{1,15}$/.test(issuedAt)) return false;
  const age = now.getTime() - Number(issuedAt);
  if (age < -30_000 || age > SIGN_UP_SIGNATURE_TTL_MS) return false;
  const expected = Buffer.from(mac(key, email, issuedAt, payload));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
};
