import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { BatchReports } from '../../../ports/catalog-batches.ts';

const TTL_SECONDS = 5 * 60;

export class S3BatchReports implements BatchReports {
  readonly #client: S3Client;
  readonly #bucket: string;

  constructor(bucket: string, client = new S3Client({})) {
    this.#client = client;
    this.#bucket = bucket;
  }

  async address(batchId: string, stage: 'preview' | 'result', fileName: string): Promise<{ url: string; expiresAt: Date }> {
    // Key of the command side's `S3BatchFiles`.
    const command = new GetObjectCommand({ Bucket: this.#bucket, Key: `batches/${batchId}/${stage}.csv`, ResponseContentDisposition: `attachment; filename="${fileName}"` });
    return { url: await getSignedUrl(this.#client, command, { expiresIn: TTL_SECONDS }), expiresAt: new Date(Date.now() + TTL_SECONDS * 1000) };
  }
}
