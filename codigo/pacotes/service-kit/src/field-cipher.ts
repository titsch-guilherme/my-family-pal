// Envelope encryption of a single sensitive field kept in the write/read model (ADR-0041): the invite token, so the
// same link can be shared again (RF-IDF-CONVITE-006). AWS: KMS customer managed key of the service, with an
// encryption context that binds the ciphertext to its record. The local AES-256-GCM cipher of local/test lives in
// `@mfp/service-kit/local` (ADR-0067): the AWS bundles never carry it. The plaintext never goes to logs, events or telemetry.

/** Binds a ciphertext to its record (KMS encryption context / GCM additional data). Values must not be secret. */
export type CipherContext = Readonly<Record<string, string>>;

export interface FieldCipher {
  encrypt(plaintext: string, context: CipherContext): Promise<string>;
  decrypt(ciphertext: string, context: CipherContext): Promise<string>;
}

export class CipherError extends Error {
  override readonly name = 'CipherError';
}

const KMS_PREFIX = 'kms.v1.';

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
 * Cipher of an AWS environment: KMS only. `mode: 'local'` is refused here; the local composition root builds the local
 * cipher with `createLocalFieldCipher` from `@mfp/service-kit/local` (ADR-0067).
 */
export async function createFieldCipher(options: {
  readonly env: string;
  readonly mode: 'kms' | 'local';
  readonly kmsKeyId?: string | undefined;
}): Promise<FieldCipher> {
  if (options.mode !== 'kms') throw new CipherError(`Only the kms cipher exists in this composition (env=${options.env}).`);
  if (!options.kmsKeyId) throw new CipherError('INVITE_TOKEN_KMS_KEY_ID is required with the kms cipher.');
  return createAwsKmsFieldCipher(options.kmsKeyId);
}
