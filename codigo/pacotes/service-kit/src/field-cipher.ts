// Envelope encryption of a single sensitive field kept in the write/read model (ADR-0041): the invite token, so the
// same link can be shared again (RF-IDF-CONVITE-006). AWS: KMS customer managed key of the service, with an
// encryption context that binds the ciphertext to its record; local/test: AES-256-GCM with a local key, never
// accepted in dev/prod. The plaintext never goes to logs, events or telemetry.

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

/** Binds a ciphertext to its record (KMS encryption context / GCM additional data). Values must not be secret. */
export type CipherContext = Readonly<Record<string, string>>;

export interface FieldCipher {
  encrypt(plaintext: string, context: CipherContext): Promise<string>;
  decrypt(ciphertext: string, context: CipherContext): Promise<string>;
}

export class CipherError extends Error {
  override readonly name = 'CipherError';
}

const LOCAL_PREFIX = 'local.v1.';
const KMS_PREFIX = 'kms.v1.';

/** Canonical form of the context (sorted keys) used as GCM additional data. */
const aad = (context: CipherContext): Buffer =>
  Buffer.from(JSON.stringify(Object.keys(context).sort().map((k) => [k, context[k]])), 'utf8');

/** AES-256-GCM with a 32-byte key (base64). Only for `local` and `test`. */
export function createLocalFieldCipher(keyBase64: string): FieldCipher {
  const key = Buffer.from(keyBase64, 'base64');
  if (key.length !== 32) throw new CipherError('A chave local precisa ter 32 bytes (base64).');
  return {
    async encrypt(plaintext, context) {
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', key, iv);
      cipher.setAAD(aad(context));
      const body = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
      return LOCAL_PREFIX + [iv, cipher.getAuthTag(), body].map((b) => b.toString('base64url')).join('.');
    },
    async decrypt(ciphertext, context) {
      if (!ciphertext.startsWith(LOCAL_PREFIX)) throw new CipherError('Formato de cifra desconhecido.');
      const [iv, tag, body] = ciphertext.slice(LOCAL_PREFIX.length).split('.').map((p) => Buffer.from(p, 'base64url'));
      if (!iv || !tag || !body) throw new CipherError('Cifra incompleta.');
      try {
        const decipher = createDecipheriv('aes-256-gcm', key, iv);
        decipher.setAAD(aad(context));
        decipher.setAuthTag(tag);
        return Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8');
      } catch {
        throw new CipherError('Could not decrypt (different key or context).');
      }
    },
  };
}

/** The two KMS calls the cipher needs (the AWS SDK client in production, a fake in tests). */
export interface KmsLike {
  encrypt(input: { KeyId: string; Plaintext: Uint8Array; EncryptionContext: Record<string, string> }): Promise<{ CiphertextBlob?: Uint8Array | undefined }>;
  decrypt(input: { KeyId: string; CiphertextBlob: Uint8Array; EncryptionContext: Record<string, string> }): Promise<{ Plaintext?: Uint8Array | undefined }>;
}

/** KMS symmetric CMK of the service. `Decrypt` checks the key id and the same encryption context. */
export function createKmsFieldCipher(kms: KmsLike, keyId: string): FieldCipher {
  return {
    async encrypt(plaintext, context) {
      const out = await kms.encrypt({ KeyId: keyId, Plaintext: Buffer.from(plaintext, 'utf8'), EncryptionContext: { ...context } });
      if (!out.CiphertextBlob) throw new CipherError('KMS did not return the ciphertext.');
      return KMS_PREFIX + Buffer.from(out.CiphertextBlob).toString('base64url');
    },
    async decrypt(ciphertext, context) {
      if (!ciphertext.startsWith(KMS_PREFIX)) throw new CipherError('Formato de cifra desconhecido.');
      const blob = Buffer.from(ciphertext.slice(KMS_PREFIX.length), 'base64url');
      const out = await kms.decrypt({ KeyId: keyId, CiphertextBlob: blob, EncryptionContext: { ...context } });
      if (!out.Plaintext) throw new CipherError('KMS did not return the plaintext.');
      return Buffer.from(out.Plaintext).toString('utf8');
    },
  };
}

/** KMS client of the AWS SDK, loaded only when used (keeps it out of local runs and tests). */
export async function createAwsKmsFieldCipher(keyId: string): Promise<FieldCipher> {
  const { KMSClient, EncryptCommand, DecryptCommand } = await import('@aws-sdk/client-kms');
  const client = new KMSClient({});
  return createKmsFieldCipher(
    {
      encrypt: (input) => client.send(new EncryptCommand(input)),
      decrypt: (input) => client.send(new DecryptCommand(input)),
    },
    keyId,
  );
}

/**
 * Cipher by environment: `kms` needs the key id; `local` (only in local/test) uses `localKey` or a fixed development
 * key that protects nothing real (the local stack has no real invites).
 */
export const LOCAL_DEVELOPMENT_KEY = Buffer.alloc(32, 7).toString('base64');

export async function createFieldCipher(options: {
  readonly env: string;
  readonly mode: 'kms' | 'local';
  readonly kmsKeyId?: string | undefined;
  readonly localKey?: string | undefined;
}): Promise<FieldCipher> {
  const local = options.env === 'local' || options.env === 'test';
  if (options.mode === 'local') {
    if (!local) throw new CipherError(`Local cipher is only allowed in local/test (env=${options.env}).`);
    return createLocalFieldCipher(options.localKey ?? LOCAL_DEVELOPMENT_KEY);
  }
  if (!options.kmsKeyId) throw new CipherError('INVITE_TOKEN_KMS_KEY_ID is required with the kms cipher.');
  return createAwsKmsFieldCipher(options.kmsKeyId);
}
