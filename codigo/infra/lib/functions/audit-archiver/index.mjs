// The SDK is the one of the Lambda runtime.
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { archiveWith } from './archive.mjs';

const s3 = new S3Client({});

export const handler = archiveWith((object) => s3.send(new PutObjectCommand({ Bucket: process.env.ARCHIVE_BUCKET, ...object })));
