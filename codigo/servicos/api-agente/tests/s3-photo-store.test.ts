import { GetObjectCommand, NoSuchKey, S3Client } from '@aws-sdk/client-s3';
import { describe, expect, it } from 'vitest';
import { S3PhotoStore, createS3Client } from '../src/adapters/outbound/s3/s3-photo-store.ts';
import { MAX_PHOTO_BYTES } from '../src/domain/photo.ts';

const ID = '01JEXAMPQE0000000000000000';

const storeWith = (get: () => Promise<unknown>, remove: () => Promise<unknown> = () => Promise.resolve({})) => {
  const sent: string[] = [];
  const send = (command: { input: { Key?: string } }) => {
    const reads = command instanceof GetObjectCommand;
    sent.push(`${reads ? 'get' : 'delete'} ${command.input.Key}`);
    return reads ? get() : remove();
  };
  return { sent, store: new S3PhotoStore({ send } as unknown as S3Client, 'photos-bucket') };
};
const object = (bytes: Uint8Array, ContentLength = bytes.length) => () => Promise.resolve({ ContentLength, Body: { transformToByteArray: () => Promise.resolve(bytes) } });

describe('S3PhotoStore (ADR-0055)', () => {
  it('signs an address that fixes the type, the size and five minutes', async () => {
    process.env.AWS_ACCESS_KEY_ID ??= 'test';
    process.env.AWS_SECRET_ACCESS_KEY ??= 'test';
    process.env.AWS_REGION ??= 'us-east-1';
    const { uploadUrl, expiresAt } = await new S3PhotoStore(createS3Client(), 'photos-bucket').createUpload('user-1', { attachmentId: ID, contentType: 'image/jpeg', sizeBytes: 1234 });
    const url = new URL(uploadUrl);
    expect(url.hostname).toMatch(/^photos-bucket\.s3\./);
    expect(url.pathname).toBe(`/photos/user-1/${ID}`);
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toBe('content-length;content-type;host');
    expect(url.searchParams.get('X-Amz-Expires')).toBe('300');
    // A checksum here would be the one of an empty body.
    expect(uploadUrl).not.toMatch(/checksum/i);
    expect(Date.parse(expiresAt) - Date.now()).toBeGreaterThan(290_000);
  });

  it('reads the photo of its owner and deletes it', async () => {
    const { store, sent } = storeWith(object(Uint8Array.from([1, 2])));
    expect(await store.take('user-1', ID)).toEqual({ bytes: Uint8Array.from([1, 2]), discarded: true });
    expect(sent).toEqual([`get photos/user-1/${ID}`, `delete photos/user-1/${ID}`]);
  });

  it('does not read what is too large, and deletes it all the same', async () => {
    const { store, sent } = storeWith(object(Uint8Array.from([1]), MAX_PHOTO_BYTES + 1));
    expect(await store.take('user-1', ID)).toEqual({ bytes: undefined, discarded: true });
    expect(sent).toHaveLength(2);
  });

  it('says when it could not delete', async () => {
    const { store } = storeWith(object(Uint8Array.from([1])), () => Promise.reject(new Error('down')));
    expect(await store.take('user-1', ID)).toMatchObject({ discarded: false });
  });

  it('a photo that is not there, or an id it never gave, is not an error', async () => {
    const missing = storeWith(() => Promise.reject(new NoSuchKey({ message: 'gone', $metadata: {} })));
    expect(await missing.store.take('user-1', ID)).toEqual({ bytes: undefined, discarded: true });
    expect(await missing.store.take('user-1', '../user-2/photo')).toEqual({ bytes: undefined, discarded: true });
    expect(missing.sent).toEqual([`get photos/user-1/${ID}`]);
  });

  it('deletes even when the read failed', async () => {
    const { store, sent } = storeWith(() => Promise.reject(new Error('down')));
    await expect(store.take('user-1', ID)).rejects.toThrow('down');
    expect(sent).toHaveLength(2);
  });
});
