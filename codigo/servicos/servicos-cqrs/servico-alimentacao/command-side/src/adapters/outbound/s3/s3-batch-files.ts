// The files of the batches, in their own private bucket, whose objects expire after 30 days (ADR-0061 item 6):
//   uploads/<uploadId>            what the operator's browser or script sends, with a signed address
//   batches/<batchId>/source      the file of the batch
//   batches/<batchId>/<stage>.csv the report of the preview and the one of the result
//   exports/<exportId>.csv        what an operator took from the catalog
import { CopyObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { BatchFiles, ReportStage } from '../../../ports/catalog-batches.ts';

const UPLOAD_TTL_SECONDS = 15 * 60;
const DOWNLOAD_TTL_SECONDS = 5 * 60;

const uploadKey = (uploadId: string) => `uploads/${uploadId}`;
const sourceKey = (batchId: string) => `batches/${batchId}/source`;
/** The operators' queries sign the address of the report by this same key. */
export const reportKey = (batchId: string, stage: ReportStage): string => `batches/${batchId}/${stage}.csv`;

export class S3BatchFiles implements BatchFiles {
  readonly #client: S3Client;
  readonly #bucket: string;

  // A signed address cannot carry the checksum of a file that nobody has seen yet.
  constructor(bucket: string, client = new S3Client({ requestChecksumCalculation: 'WHEN_REQUIRED' })) {
    this.#client = client;
    this.#bucket = bucket;
  }

  async uploadAddress(uploadId: string, { contentType, sizeBytes }: { readonly contentType: string; readonly sizeBytes: number }): Promise<{ url: string; expiresAt: Date }> {
    const command = new PutObjectCommand({ Bucket: this.#bucket, Key: uploadKey(uploadId), ContentType: contentType, ContentLength: sizeBytes });
    // Both are signed: another type or a bigger file does not get in.
    const url = await getSignedUrl(this.#client, command, { expiresIn: UPLOAD_TTL_SECONDS, signableHeaders: new Set(['content-type', 'content-length', 'host']) });
    return { url, expiresAt: new Date(Date.now() + UPLOAD_TTL_SECONDS * 1000) };
  }

  async keepUpload(uploadId: string, batchId: string): Promise<boolean> {
    try {
      await this.#client.send(new CopyObjectCommand({ Bucket: this.#bucket, Key: sourceKey(batchId), CopySource: `${this.#bucket}/${uploadKey(uploadId)}` }));
      return true;
    } catch (error) {
      if (error instanceof Error && ['NoSuchKey', 'NotFound'].includes(error.name)) return false;
      throw error;
    }
  }

  async putSource(batchId: string, body: string): Promise<void> {
    await this.#client.send(new PutObjectCommand({ Bucket: this.#bucket, Key: sourceKey(batchId), Body: body, ContentType: 'application/x-ndjson' }));
  }

  async source(batchId: string): Promise<Uint8Array> {
    const { Body } = await this.#client.send(new GetObjectCommand({ Bucket: this.#bucket, Key: sourceKey(batchId) }));
    if (!Body) throw new Error('The file of the batch is empty.');
    return Body.transformToByteArray();
  }

  async putReport(batchId: string, stage: ReportStage, csv: string): Promise<void> {
    await this.#client.send(new PutObjectCommand({ Bucket: this.#bucket, Key: reportKey(batchId, stage), Body: csv, ContentType: 'text/csv; charset=utf-8' }));
  }

  async putExport(exportId: string, csv: string, fileName: string): Promise<{ url: string; expiresAt: Date }> {
    const file = { Bucket: this.#bucket, Key: `exports/${exportId}.csv` };
    await this.#client.send(new PutObjectCommand({ ...file, Body: csv, ContentType: 'text/csv; charset=utf-8' }));
    const url = await getSignedUrl(this.#client, new GetObjectCommand({ ...file, ResponseContentDisposition: `attachment; filename="${fileName}"` }), { expiresIn: DOWNLOAD_TTL_SECONDS });
    return { url, expiresAt: new Date(Date.now() + DOWNLOAD_TTL_SECONDS * 1000) };
  }
}
