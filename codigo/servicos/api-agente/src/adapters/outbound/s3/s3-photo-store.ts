import { DeleteObjectCommand, GetObjectCommand, NoSuchKey, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { MAX_PHOTO_BYTES } from '../../../domain/photo.ts';
import type { PhotoStore } from '../../../ports/photo-store.ts';

const UPLOAD_SECONDS = 5 * 60;

/** The id comes back from the client, and becomes part of a key. */
const ULID = /^[0-9A-HJKMNP-TV-Z]{26}$/;

const keyOf = (userId: string, attachmentId: string): string => `photos/${userId}/${attachmentId}`;

/** Without the default checksum: the signature would fix the one of an empty body, and no photo would be accepted. */
export const createS3Client = (): S3Client => new S3Client({ requestChecksumCalculation: 'WHEN_REQUIRED' });

export class S3PhotoStore implements PhotoStore {
  readonly #client: S3Client;
  readonly #bucket: string;

  constructor(client: S3Client, bucket: string) {
    this.#client = client;
    this.#bucket = bucket;
  }

  async createUpload(userId: string, { attachmentId, contentType, sizeBytes }: Parameters<PhotoStore['createUpload']>[1]): ReturnType<PhotoStore['createUpload']> {
    const signingDate = new Date();
    const command = new PutObjectCommand({ Bucket: this.#bucket, Key: keyOf(userId, attachmentId), ContentType: contentType, ContentLength: sizeBytes });
    const uploadUrl = await getSignedUrl(this.#client, command, { expiresIn: UPLOAD_SECONDS, signingDate, signableHeaders: new Set(['host', 'content-type', 'content-length']) });
    return { uploadUrl, expiresAt: new Date(signingDate.getTime() + UPLOAD_SECONDS * 1000).toISOString() };
  }

  async take(userId: string, attachmentId: string): ReturnType<PhotoStore['take']> {
    if (!ULID.test(attachmentId)) return { bytes: undefined, discarded: true };
    const target = { Bucket: this.#bucket, Key: keyOf(userId, attachmentId) };
    try {
      const { Body: body, ContentLength: size = 0 } = await this.#client.send(new GetObjectCommand(target));
      // Left unread, the body would hold the connection.
      const bytes = size > MAX_PHOTO_BYTES ? void (body as { destroy?: () => void } | undefined)?.destroy?.() : await body?.transformToByteArray();
      return { bytes, discarded: await this.#delete(target) };
    } catch (error) {
      if (error instanceof NoSuchKey) return { bytes: undefined, discarded: true };
      await this.#delete(target);
      throw error;
    }
  }

  async #delete(target: { readonly Bucket: string; readonly Key: string }): Promise<boolean> {
    try {
      await this.#client.send(new DeleteObjectCommand(target));
      return true;
    } catch {
      return false;
    }
  }
}
