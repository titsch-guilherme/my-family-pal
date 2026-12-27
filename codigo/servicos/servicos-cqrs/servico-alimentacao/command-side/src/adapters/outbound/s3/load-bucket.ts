// Files of the load bucket of mfp-shared (ADR-0074 item 2): too big for git, named and hashed by the manifest.
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';

export type ReadObject = (key: string) => Promise<Buffer>;

export const loadBucket = (bucket: string): ReadObject => {
  const s3 = new S3Client({});
  return async (key) => {
    const object = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!object.Body) throw new Error(`${key}: empty object`);
    return Buffer.from(await object.Body.transformToByteArray());
  };
};
