// The batches of the base catalog (RF-BKO-CATBASE-002 to -007, ADR-0061 item 6): a private bucket for the files, and a queue
// whose messages are slices of a batch, gone through one at a time by their own function.
import { Duration, RemovalPolicy, Validations, type Stack } from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';

/** RN-BKO-CATBASE-010: the time there is to undo a batch. */
const FILES_KEPT = Duration.days(30);
/** Seconds of the worker for one slice; the queue waits longer than that before it delivers a message again. */
export const BATCH_WORKER_TIMEOUT = 120;
/** `MAX_RECEIVES` of the command side's `catalog-batch-handler.ts`: on the last one it refuses the preview. */
const MAX_RECEIVES = 5;

export interface CatalogBatchesProps {
  readonly prefix: string;
  /** Origins of the dashboard: its page sends the files straight to the bucket. */
  readonly origins: string[];
  readonly alarms: AlarmTarget;
  readonly service: string;
}

export interface CatalogBatches {
  readonly variables: Readonly<Record<'BATCH_BUCKET' | 'BATCH_QUEUE_URL', string>>;
  /** The commands take the files in and start the work. */
  readonly grantStart: (command: lambda.Function) => void;
  /** The queries only sign the address of a report. */
  readonly grantReports: (query: lambda.Function) => void;
  readonly runWith: (worker: lambda.Function, key: kms.IKey) => void;
}

export const catalogBatches = (scope: Stack, { prefix, origins, alarms, service }: CatalogBatchesProps): CatalogBatches => {
  const bucket = new s3.Bucket(scope, 'CatalogBatchFiles', {
    blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    encryption: s3.BucketEncryption.S3_MANAGED,
    enforceSSL: true,
    lifecycleRules: [{ expiration: FILES_KEPT, abortIncompleteMultipartUploadAfter: Duration.days(1) }],
    cors: [{ allowedOrigins: origins, allowedMethods: [s3.HttpMethods.PUT], allowedHeaders: ['content-type'], maxAge: 600 }],
    // Nothing outlives 30 days in it: the catalog and its history are in the table.
    removalPolicy: RemovalPolicy.DESTROY,
    autoDeleteObjects: true,
  });
  Validations.of(bucket).acknowledge({
    id: 'AwsSolutions-S1',
    reason: 'Private bucket of files kept for 30 days, with no personal data: the trail of the backoffice records who sent, applied or read each batch.',
  });
  const secure = { encryption: sqs.QueueEncryption.SQS_MANAGED, enforceSSL: true };
  const dlq = new sqs.Queue(scope, 'CatalogBatchDlq', { queueName: `${prefix}-catalog-batch-dlq`, retentionPeriod: Duration.days(14), ...secure });
  const queue = new sqs.Queue(scope, 'CatalogBatchQueue', {
    queueName: `${prefix}-catalog-batch`,
    visibilityTimeout: Duration.seconds(BATCH_WORKER_TIMEOUT * 1.5),
    ...secure,
    deadLetterQueue: { queue: dlq, maxReceiveCount: MAX_RECEIVES },
  });
  dlqAlarm(scope, alarms, 'CatalogBatchDlqAlarm', dlq, `${service}-catalog-batch`);
  const allow = (fn: lambda.Function, actions: string[], resources: string[]) => void fn.addToRolePolicy(new iam.PolicyStatement({ actions, resources }));
  /** Files under a prefix of the bucket: their names have the id of the upload or of the batch. */
  const allowFiles = (fn: lambda.Function, actions: string[], folder: 'uploads' | 'batches' | 'exports') => {
    allow(fn, actions, [bucket.arnForObjects(`${folder}/*`)]);
    Validations.of(fn).acknowledge({
      id: `AwsSolutions-IAM5[Resource::<${scope.getLogicalId(bucket.node.defaultChild as s3.CfnBucket)}.Arn>/${folder}/*]`,
      reason: `Only the objects under ${folder}/ of the bucket of the catalog batches, whose names are made at run time.`,
    });
  };
  // Without it, S3 answers "access denied" for a file that was never sent.
  const allowNotFound = (fn: lambda.Function) => allow(fn, ['s3:ListBucket'], [bucket.bucketArn]);

  return {
    variables: { BATCH_BUCKET: bucket.bucketName, BATCH_QUEUE_URL: queue.queueUrl },
    grantStart: (command) => {
      allowFiles(command, ['s3:PutObject', 's3:GetObject'], 'uploads');
      allowFiles(command, ['s3:PutObject'], 'batches');
      // The address of an export is signed by the command that makes it.
      allowFiles(command, ['s3:PutObject', 's3:GetObject'], 'exports');
      allowNotFound(command);
      queue.grantSendMessages(command);
    },
    grantReports: (query) => allowFiles(query, ['s3:GetObject'], 'batches'),
    runWith: (worker, key) => {
      allowFiles(worker, ['s3:GetObject', 's3:PutObject'], 'batches');
      queue.grantSendMessages(worker);
      key.grantEncryptDecrypt(worker);
      // Every item is in one partition of the table: two batches at a time is what it takes without slowing the searches.
      worker.addEventSource(new SqsEventSource(queue, { batchSize: 1, maxConcurrency: 2, reportBatchItemFailures: true }));
    },
  };
};
