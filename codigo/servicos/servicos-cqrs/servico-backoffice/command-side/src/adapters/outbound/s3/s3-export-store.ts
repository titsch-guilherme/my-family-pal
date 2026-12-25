import { randomUUID } from 'node:crypto';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { Clock } from '@mfp/admin-kit/core';
import type { ExportStore } from '../../../ports/backoffice.ts';

const LINK_TTL_SECONDS = 5 * 60;

/** Bucket `mfp-<env>-backoffice-exports-<account>`: private, and each file is deleted after a day. */
export class S3ExportStore implements ExportStore {
  readonly #client: S3Client;
  readonly #bucket: string;
  readonly #clock: Clock;

  constructor(bucket: string, clock: Clock, client: S3Client = new S3Client({})) {
    this.#bucket = bucket;
    this.#clock = clock;
    this.#client = client;
  }

  async put(fileName: string, content: string): Promise<{ url: string; expiresAt: Date }> {
    const object = { Bucket: this.#bucket, Key: `audit/${randomUUID()}/${fileName}` };
    await this.#client.send(
      new PutObjectCommand({ ...object, Body: content, ContentType: 'text/csv; charset=utf-8', ContentDisposition: `attachment; filename="${fileName}"` }),
    );
    const expiresAt = new Date(this.#clock.now().getTime() + LINK_TTL_SECONDS * 1000);
    return { url: await getSignedUrl(this.#client, new GetObjectCommand(object), { expiresIn: LINK_TTL_SECONDS }), expiresAt };
  }
}
