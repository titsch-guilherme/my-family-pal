// `mfp-<env>-backoffice-data`: the storage of the management API itself (ADR-0069). None of it holds data of a family nor
// belongs to a service: `exports` keeps for a day the files an operator downloads; `control` has confirmations, idempotency,
// last access and the calls of each operator (RN-BKO-API-006); `audit` receives the trail of the operators (RN-BKO-AUDIT-001).
// The immutable copy in the security account is still missing (RN-BKO-AUDIT-004, DEC-1014).
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { AUDIT_ABOUT_INDEX } from './management-access.ts';

export class BackofficeDataStack extends Stack {
  readonly controlTable: dynamodb.TableV2;
  readonly auditTable: dynamodb.TableV2;
  readonly exportBucket: s3.Bucket;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, props: StackProps) {
    super(scope, id, props);
    const common = {
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      deletionProtection: config.data.deletionProtection,
      removalPolicy: config.data.retainOnDelete ? RemovalPolicy.RETAIN : RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'expiresAt',
    };
    this.controlTable = new dynamodb.TableV2(this, 'ControlTable', { ...common, tableName: `mfp-${config.name}-backoffice-control` });
    this.auditTable = new dynamodb.TableV2(this, 'AuditTable', {
      ...common,
      tableName: `mfp-${config.name}-backoffice-audit`,
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      // What was done to one family or account, for its timeline (RF-BKO-VISAO-006).
      globalSecondaryIndexes: [
        { indexName: AUDIT_ABOUT_INDEX, partitionKey: { name: 'about', type: dynamodb.AttributeType.STRING }, sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING } },
      ],
    });
    // The files are copies of the trail, made again at any time: none is kept, in any environment.
    this.exportBucket = new s3.Bucket(this, 'Exports', {
      bucketName: `mfp-${config.name}-backoffice-exports-${this.account}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.KMS,
      encryptionKey: key,
      bucketKeyEnabled: true,
      enforceSSL: true,
      objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
      lifecycleRules: [{ expiration: Duration.days(1), abortIncompleteMultipartUploadAfter: Duration.days(1) }],
      removalPolicy: RemovalPolicy.DESTROY,
    });
  }
}
