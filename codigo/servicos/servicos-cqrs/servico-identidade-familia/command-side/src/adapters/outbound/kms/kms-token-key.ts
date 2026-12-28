import { createPublicKey, verify, type KeyObject } from 'node:crypto';
import { GetPublicKeyCommand, KMSClient, SignCommand } from '@aws-sdk/client-kms';
import type { TokenSigner, TokenVerifier } from '../../../ports/token-key.ts';

/** What the adapters need from `KMSClient`. */
export interface KmsClientLike {
  send(command: SignCommand | GetPublicKeyCommand): Promise<unknown>;
}

export const createKmsClient = (): KmsClientLike => new KMSClient({}) as KmsClientLike;

/** The private half never leaves KMS. */
export const createKmsTokenSigner = (client: KmsClientLike, keyId: string): TokenSigner => ({
  sign: async (text) => {
    const { Signature } = (await client.send(new SignCommand({ KeyId: keyId, Message: Buffer.from(text), MessageType: 'RAW', SigningAlgorithm: 'RSASSA_PKCS1_V1_5_SHA_256' }))) as { readonly Signature?: Uint8Array };
    if (!Signature) throw new Error('KMS did not return the signature.');
    return Signature;
  },
});

/** Asks for the public half once per instance; a failure is asked for again on the next request. */
export const createKmsTokenVerifier = (client: KmsClientLike, keyId: string): TokenVerifier => {
  let key: Promise<KeyObject> | undefined;
  const load = async (): Promise<KeyObject> => {
    const { PublicKey } = (await client.send(new GetPublicKeyCommand({ KeyId: keyId }))) as { readonly PublicKey?: Uint8Array };
    if (!PublicKey) throw new Error('KMS did not return the public key.');
    return createPublicKey({ key: Buffer.from(PublicKey), format: 'der', type: 'spki' });
  };
  return {
    isSigned: async (text, signature) => {
      key ??= load().catch((error: unknown) => {
        key = undefined;
        throw error;
      });
      return verify('RSA-SHA256', Buffer.from(text), await key, signature);
    },
  };
};
