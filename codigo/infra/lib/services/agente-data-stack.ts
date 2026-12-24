// `mfp-<env>-svc-agente-data`: the tables of the assistant, PK/SK, on demand. One has the conversations, usage counters and
// pending actions; the other, only what people send to the team, so that reading it opens no other conversation (ADR-0053 §5).
// And the bucket where a photo waits to be read once (ADR-0055).
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'agente';
export const BY_UPDATED_AT = 'byUpdatedAt';
export const BY_MONTH = 'byMonth';

const photoBucketName = (config: EnvConfig, account: string): string => `mfp-${config.name}-${SERVICE}-photos-${account}`;

/** Where the web-app sends a photo: goes in the `connect-src` of its pages. */
export const photoOrigin = (config: EnvConfig, account: string): string => `https://${photoBucketName(config, account)}.s3.${config.region}.amazonaws.com`;

export class AgenteDataStack extends Stack {
  readonly table: dynamodb.TableV2;
  readonly sharedTable: dynamodb.TableV2;
  readonly photos: s3.Bucket;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    const settings = {
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      timeToLiveAttribute: 'ttl',
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    } satisfies dynamodb.TablePropsV2;
    this.table = new dynamodb.TableV2(this, 'Table', {
      ...settings,
      tableName: `mfp-${config.name}-${SERVICE}`,
      // Conversations of a person by the last message, with strong reads. A local index only exists if born with the table.
      localSecondaryIndexes: [{ indexName: BY_UPDATED_AT, sortKey: { name: 'updatedAt', type: dynamodb.AttributeType.STRING } }],
      // Use of the families in a month, for the team (RF-BKO-USOIA-005). Only that has `usageMonth`: no conversation is here.
      globalSecondaryIndexes: [
        { indexName: BY_MONTH, partitionKey: { name: 'usageMonth', type: dynamodb.AttributeType.STRING }, sortKey: { name: 'PK', type: dynamodb.AttributeType.STRING } },
      ],
    });
    this.sharedTable = new dynamodb.TableV2(this, 'SharedTable', { ...settings, tableName: `mfp-${config.name}-${SERVICE}-shared` });
    this.photos = new s3.Bucket(this, 'Photos', {
      bucketName: photoBucketName(config, this.account),
      encryption: s3.BucketEncryption.KMS,
      encryptionKey: key,
      bucketKeyEnabled: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
      enforceSSL: true,
      // The service deletes each photo as it reads it. This is for the ones it never got to: one day is the shortest S3 takes.
      lifecycleRules: [{ expiration: Duration.days(1), abortIncompleteMultipartUploadAfter: Duration.days(1) }],
      cors: [{ allowedOrigins: [...config.api.corsOrigins], allowedMethods: [s3.HttpMethods.PUT], allowedHeaders: ['content-type'], maxAge: 3600 }],
      // Nothing here is worth keeping, in any environment.
      removalPolicy: RemovalPolicy.DESTROY,
    });
  }
}
