// `mfp-<env>-backoffice-data`: the storage of the management API itself (ADR-0069). None of it holds data of a family nor
// belongs to a service: `exports` keeps for a day the files an operator downloads; `control` has confirmations, idempotency,
// last access and the calls of each operator (RN-BKO-API-006); `audit` receives the trail of the operators (RN-BKO-AUDIT-001).
// A function copies each record to the security account, where no one can change it (RN-BKO-AUDIT-004); it is the only one that
// reads the stream, and it writes nowhere else.
import { Duration, RemovalPolicy, Stack, Validations, type StackProps } from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { DynamoEventSource, SqsDlq } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { dlqAlarm, type AlarmTarget } from '../observability/alarms.ts';
import { infraFunction } from '../paths.ts';
import { backofficeAuditBucketName, backofficeAuditRoleName } from '../platform/names.ts';
import { retainInProd } from '../removal.ts';
import { AUDIT_ABOUT_INDEX } from './management-access.ts';

export class BackofficeDataStack extends Stack {
  readonly controlTable: dynamodb.TableV2;
  readonly auditTable: dynamodb.TableV2;
  readonly exportBucket: s3.Bucket;

  constructor(scope: Construct, id: string, config: EnvConfig, key: kms.IKey, { alarms, ...props }: StackProps & { readonly alarms: AlarmTarget }) {
    super(scope, id, props);
    const archiveAccount = config.backoffice?.auditArchiveAccount;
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
      ...(archiveAccount ? { dynamoStream: dynamodb.StreamViewType.NEW_IMAGE } : {}),
      // What was done to one family or account, for its timeline (RF-BKO-VISAO-006).
      globalSecondaryIndexes: [
        { indexName: AUDIT_ABOUT_INDEX, partitionKey: { name: 'about', type: dynamodb.AttributeType.STRING }, sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING } },
      ],
    });
    if (archiveAccount) this.#archive(config, key, archiveAccount, alarms);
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

  #archive(config: EnvConfig, key: kms.IKey, account: string, alarms: AlarmTarget): void {
    const name = backofficeAuditRoleName(config.name);
    const bucket = backofficeAuditBucketName(config.name, account);
    const logGroup = new logs.LogGroup(this, 'AuditArchiverLogs', {
      logGroupName: `/aws/lambda/${name}`,
      retention: config.observability.logRetentionDays,
      removalPolicy: retainInProd(config),
    });
    // The bucket policy names this role.
    const role = new iam.Role(this, 'AuditArchiverRole', { roleName: name, assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com') });
    logGroup.grantWrite(role);
    role.addToPolicy(new iam.PolicyStatement({ actions: ['s3:PutObject'], resources: [`arn:${this.partition}:s3:::${bucket}/*`] }));
    const archiver = new lambda.Function(this, 'AuditArchiver', {
      functionName: name,
      role,
      runtime: lambda.Runtime.NODEJS_26_X,
      architecture: lambda.Architecture.ARM_64,
      tracing: lambda.Tracing.ACTIVE,
      code: lambda.Code.fromAsset(infraFunction('audit-archiver')),
      handler: 'index.handler',
      memorySize: 256,
      timeout: Duration.seconds(30),
      environment: { ARCHIVE_BUCKET: bucket },
      logGroup,
    });
    // It only has the position of the records in the stream; the runbook copies them again from the table.
    const dlq = new sqs.Queue(this, 'AuditArchiverDlq', {
      queueName: `${name}-dlq`,
      retentionPeriod: Duration.days(14),
      encryption: sqs.QueueEncryption.SQS_MANAGED,
      enforceSSL: true,
    });
    key.grantDecrypt(role);
    archiver.addEventSource(
      new DynamoEventSource(this.auditTable, {
        startingPosition: lambda.StartingPosition.TRIM_HORIZON,
        batchSize: 25,
        reportBatchItemFailures: true,
        retryAttempts: 10,
        onFailure: new SqsDlq(dlq),
        // Not the removal of a record at the end of its 2 years.
        filters: [lambda.FilterCriteria.filter({ eventName: lambda.FilterRule.isEqual('INSERT') })],
      }),
    );
    Validations.of(role).acknowledge({
      id: 'AwsSolutions-IAM5',
      reason: 'Adds to any key of the one bucket that only it writes in; `*` is of X-Ray and of the list of streams. The actions are asserted in test/audit-archiver.test.ts.',
    });
    Validations.of(dlq).acknowledge({ id: 'AwsSolutions-SQS3', reason: 'It is the dead-letter queue of the stream.' });
    dlqAlarm(this, alarms, 'AuditArchiverDlqAlarm', dlq, 'backoffice-audit-archiver');
  }
}
