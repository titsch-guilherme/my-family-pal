// The code an authenticator app shows (RFC 6238: SHA-1, 30 seconds, 6 digits), from the secret the sign-in page gives.
import { createHmac } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const TOTP_STEP_MS = 30_000;

/** Bytes of a base32 secret; spaces, dashes and padding are ignored, as an authenticator app does. */
export const base32Bytes = (secret) => {
  const clean = secret.toUpperCase().replace(/[\s=-]/g, '');
  let bits = '';
  for (const char of clean) {
    const value = ALPHABET.indexOf(char);
    if (value < 0) throw new Error('The authenticator secret is not base32.');
    bits += value.toString(2).padStart(5, '0');
  }
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)));
};

export const totp = (secret, now = Date.now()) => {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(now / TOTP_STEP_MS)));
  const digest = createHmac('sha1', base32Bytes(secret)).update(counter).digest();
  const offset = digest[digest.length - 1] & 0xf;
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, '0');
};

/**
 * Codes of one operator. The user pool takes each code once, so asking for another in the same 30 seconds waits for the
 * next one, as a person does looking at the app.
 */
export const authenticator = (secret, { now = Date.now, wait = (ms) => new Promise((done) => setTimeout(done, ms)) } = {}) => {
  let used = -1;
  return {
    code: async () => {
      if (Math.floor(now() / TOTP_STEP_MS) <= used) await wait((used + 1) * TOTP_STEP_MS - now() + 500);
      used = Math.floor(now() / TOTP_STEP_MS);
      return totp(secret, now());
    },
  };
};
