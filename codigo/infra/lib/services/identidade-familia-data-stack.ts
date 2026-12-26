// `mfp-<env>-svc-identidade-familia-data`: the service's tables (ADR-0020), the same keys the local environment
// creates (codigo/ambiente-local/src/bootstrap.ts): PK/SK, on demand; the write table has Streams for the outbox.
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';

export const SERVICE = 'identidade-familia';

export class IdentidadeFamiliaDataStack extends Stack {
  readonly writeTable: dynamodb.TableV2;
  readonly readTable: dynamodb.TableV2;
  /** Copies of the data of a person, at their request (RF-BKO-ACAO-007): only where there is a backoffice to make them. */
  readonly exports: s3.Bucket | undefined;
  /** Timeline of the families and accounts, for the operators; an environment without the backoffice keeps none. */
  readonly timelineTable: dynamodb.TableV2 | undefined;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    const common = {
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
    };
    this.writeTable = new dynamodb.TableV2(this, 'WriteTable', {
      ...common,
      tableName: `mfp-${config.name}-${SERVICE}-write`,
      // Outbox (90 days) and idempotency records (24 h) expire through `expiresAt`.
      timeToLiveAttribute: 'expiresAt',
      dynamoStream: dynamodb.StreamViewType.NEW_IMAGE,
    });
    this.readTable = new dynamodb.TableV2(this, 'ReadTable', { ...common, tableName: `mfp-${config.name}-${SERVICE}-read` });
    this.exports = config.backoffice
      ? new s3.Bucket(this, 'Exports', {
          bucketName: `mfp-${config.name}-user-exports-${this.account}`,
          encryption: s3.BucketEncryption.KMS,
          encryptionKey: key,
          bucketKeyEnabled: true,
          blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
          objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
          enforceSSL: true,
          // The service refuses a file after 7 days (RN-BKO-ACAO-005); one more day, so that S3 never takes it before that.
          lifecycleRules: [{ expiration: Duration.days(8), abortIncompleteMultipartUploadAfter: Duration.days(1) }],
          // Every file here is a copy: nothing is lost with it.
          removalPolicy: RemovalPolicy.DESTROY,
        })
      : undefined;
    // Each entry expires after 12 months (RN-BKO-VISAO-006).
    this.timelineTable = config.backoffice
      ? new dynamodb.TableV2(this, 'TimelineTable', { ...common, tableName: `mfp-${config.name}-${SERVICE}-timeline`, timeToLiveAttribute: 'expiresAt' })
      : undefined;
  }
}
