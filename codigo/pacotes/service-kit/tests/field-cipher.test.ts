import { describe, expect, it } from 'vitest';
import { CipherError, createFieldCipher, createKmsFieldCipher, type KmsLike } from '../src/field-cipher.ts';
import { createLocalFieldCipher, LOCAL_DEVELOPMENT_KEY } from '../src/local/index.ts';

const context = { service: 'identidade-familia', familyId: 'f-1', tokenHash: 'abc' };

describe('field cipher (ADR-0041)', () => {
  it('local: round trip, never the plaintext in the ciphertext, a new IV each time', async () => {
    const cipher = createLocalFieldCipher(LOCAL_DEVELOPMENT_KEY);
    const a = await cipher.encrypt('token-secreto', context);
    const b = await cipher.encrypt('token-secreto', context);
    expect(a).not.toContain('token-secreto');
    expect(a).not.toBe(b);
    expect(await cipher.decrypt(a, { ...context })).toBe('token-secreto');
  });

  it('local: another record (context) or another key cannot decrypt', async () => {
    const cipher = createLocalFieldCipher(LOCAL_DEVELOPMENT_KEY);
    const sealed = await cipher.encrypt('token-secreto', context);
    await expect(cipher.decrypt(sealed, { ...context, familyId: 'f-2' })).rejects.toBeInstanceOf(CipherError);
    const other = createLocalFieldCipher(Buffer.alloc(32, 9).toString('base64'));
    await expect(other.decrypt(sealed, context)).rejects.toBeInstanceOf(CipherError);
  });

  it('kms: sends the key id and the encryption context both ways', async () => {
    const calls: Array<{ op: string; context: Record<string, string>; keyId: string }> = [];
    const kms: KmsLike = {
      encrypt: async (i) => (calls.push({ op: 'encrypt', context: i.EncryptionContext, keyId: i.KeyId }), { CiphertextBlob: Buffer.from(`sealed:${Buffer.from(i.Plaintext).toString()}`) }),
      decrypt: async (i) => (calls.push({ op: 'decrypt', context: i.EncryptionContext, keyId: i.KeyId }), { Plaintext: Buffer.from(Buffer.from(i.CiphertextBlob).toString().replace('sealed:', '')) }),
    };
    const cipher = createKmsFieldCipher(kms, 'alias/mfp-dev-identidade-familia');
    const sealed = await cipher.encrypt('t', context);
    expect(sealed.startsWith('kms.v1.')).toBe(true);
    expect(await cipher.decrypt(sealed, context)).toBe('t');
    expect(calls.map((c) => [c.op, c.keyId, c.context.familyId])).toEqual([
      ['encrypt', 'alias/mfp-dev-identidade-familia', 'f-1'],
      ['decrypt', 'alias/mfp-dev-identidade-familia', 'f-1'],
    ]);
  });

  it('the AWS composition only builds the kms cipher, and kms needs the key id (ADR-0067)', async () => {
    await expect(createFieldCipher({ env: 'dev', mode: 'local' })).rejects.toBeInstanceOf(CipherError);
    await expect(createFieldCipher({ env: 'local', mode: 'local' })).rejects.toBeInstanceOf(CipherError);
    await expect(createFieldCipher({ env: 'prod', mode: 'kms' })).rejects.toBeInstanceOf(CipherError);
  });
});
