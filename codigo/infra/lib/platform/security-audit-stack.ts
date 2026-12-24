// `mfp-security-audit` (mfp-security): centralized audit of ADR-0001 §7 and contas-e-isolamento §8.
// - Log archive: KMS key and versioned bucket that receive the organization trail of the management account
//   (1 year, cold class after 90 days).
// - Backoffice trail: per environment, the bucket that no one can change (Object Lock), written by one role of the
//   environment (RN-BKO-AUDIT-004). Encrypted by S3: a key of ours could be deleted, and the records with it.
// - GuardDuty: this account is the delegated administrator (set by `mfp-org-services`); every member is enabled with
//   the foundational protection only, unless `guardDutyExtraProtections` is turned on (cost, RNF-CUSTOS-002).
// - IAM Access Analyzer with the organization as zone of trust (free external-access findings).
// - Alarms: the `mfp-security-alerts` bus receives the events forwarded by every account and the high-severity
//   GuardDuty findings, and sends them by e-mail (topic subscription confirmed once by the recipient).
// Security Hub and AWS Config (at least in prod, ADR-0001 §7) are not here yet: they start with the prod workload.
import { Duration, RemovalPolicy, Stack, Validations, type StackProps } from 'aws-cdk-lib';
import * as accessanalyzer from 'aws-cdk-lib/aws-accessanalyzer';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import { AwsCustomResource, AwsCustomResourcePolicy, PhysicalResourceId } from 'aws-cdk-lib/custom-resources';
import type { Construct } from 'constructs';
import type { OrgConfig } from '../../envs/_org-schema.ts';
import { ALERT_BUS_NAME } from '../baseline/security-events.ts';
import { auditBucketName, auditKeyAlias, backofficeAuditBucketName, backofficeAuditRoleName } from './names.ts';

export const GUARDDUTY_FEATURES = [
  'S3_DATA_EVENTS',
  'EKS_AUDIT_LOGS',
  'EBS_MALWARE_PROTECTION',
  'RDS_LOGIN_EVENTS',
  'LAMBDA_NETWORK_LOGS',
  'RUNTIME_MONITORING',
] as const;

export class SecurityAuditStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const management = config.accounts.management;
    const trailArn = `arn:${this.partition}:cloudtrail:${this.region}:${management}:trail/${config.security.trailName}`;

    // Log archive.
    const key = new kms.Key(this, 'AuditKey', {
      alias: auditKeyAlias,
      description: 'My Family Pal: organization trail and security alerts',
      enableKeyRotation: true,
      removalPolicy: RemovalPolicy.RETAIN,
    });
    key.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'CloudTrailEncrypt',
        principals: [new iam.ServicePrincipal('cloudtrail.amazonaws.com')],
        actions: ['kms:GenerateDataKey*', 'kms:DescribeKey'],
        resources: ['*'],
        conditions: {
          StringEquals: { 'aws:SourceArn': trailArn },
          StringLike: { 'kms:EncryptionContext:aws:cloudtrail:arn': `arn:${this.partition}:cloudtrail:*:${management}:trail/*` },
        },
      }),
    );
    key.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'AlertsEncrypt',
        principals: [new iam.ServicePrincipal('events.amazonaws.com')],
        actions: ['kms:GenerateDataKey*', 'kms:Decrypt'],
        resources: ['*'],
        // Only for the alert topic of this account (SNS always sends this encryption context): no confused deputy.
        conditions: {
          StringEquals: { 'kms:EncryptionContext:aws:sns:topicArn': `arn:${this.partition}:sns:${this.region}:${this.account}:mfp-security-alerts` },
        },
      }),
    );

    const bucket = new s3.Bucket(this, 'AuditLogs', {
      bucketName: auditBucketName(this.account),
      encryption: s3.BucketEncryption.KMS,
      encryptionKey: key,
      bucketKeyEnabled: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      versioned: true,
      objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
      removalPolicy: RemovalPolicy.RETAIN,
      lifecycleRules: [
        {
          transitions: [{ storageClass: s3.StorageClass.GLACIER_INSTANT_RETRIEVAL, transitionAfter: Duration.days(90) }],
          expiration: Duration.days(config.security.auditLogRetentionDays),
          noncurrentVersionExpiration: Duration.days(30),
        },
      ],
    });
    const cloudtrail = new iam.ServicePrincipal('cloudtrail.amazonaws.com');
    bucket.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'CloudTrailAclCheck',
        principals: [cloudtrail],
        actions: ['s3:GetBucketAcl'],
        resources: [bucket.bucketArn],
        conditions: { StringEquals: { 'aws:SourceArn': trailArn } },
      }),
    );
    bucket.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'CloudTrailWrite',
        principals: [cloudtrail],
        actions: ['s3:PutObject'],
        resources: [bucket.arnForObjects(`AWSLogs/${management}/*`), bucket.arnForObjects(`AWSLogs/${config.organizationId}/*`)],
        conditions: { StringEquals: { 'aws:SourceArn': trailArn, 's3:x-amz-acl': 'bucket-owner-full-control' } },
      }),
    );

    // Immutable copy of the operators' trail.
    const backofficeAudit = (['dev', 'prod'] as const).map((name) => {
      const { mode, retentionDays } = config.security.backofficeAudit[name];
      const retention = Duration.days(retentionDays);
      const archive = new s3.Bucket(this, `BackofficeAudit-${name}`, {
        bucketName: backofficeAuditBucketName(name, this.account),
        encryption: s3.BucketEncryption.S3_MANAGED,
        blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
        enforceSSL: true,
        versioned: true,
        objectLockDefaultRetention: mode === 'COMPLIANCE' ? s3.ObjectLockRetention.compliance(retention) : s3.ObjectLockRetention.governance(retention),
        objectOwnership: s3.ObjectOwnership.BUCKET_OWNER_ENFORCED,
        removalPolicy: RemovalPolicy.RETAIN,
        lifecycleRules: [{ expiration: retention, noncurrentVersionExpiration: Duration.days(1) }, { expiredObjectDeleteMarker: true }],
      });
      archive.addToResourcePolicy(
        new iam.PolicyStatement({
          sid: 'ArchiverWrites',
          // By condition: S3 refuses a principal that does not exist yet, and the environment comes after this stack.
          principals: [new iam.AccountPrincipal(config.accounts[name])],
          actions: ['s3:PutObject'],
          resources: [archive.arnForObjects('*')],
          conditions: {
            ArnEquals: { 'aws:PrincipalArn': `arn:${this.partition}:iam::${config.accounts[name]}:role/${backofficeAuditRoleName(name)}` },
            // Never over a record that is already there.
            Null: { 's3:if-none-match': 'false' },
          },
        }),
      );
      return archive;
    });

    // Alarms.
    const topic = new sns.Topic(this, 'AlertTopic', { topicName: 'mfp-security-alerts', masterKey: key, enforceSSL: true });
    topic.addSubscription(new subscriptions.EmailSubscription(config.security.alertEmail));
    topic.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'AlertsPublish',
        principals: [new iam.ServicePrincipal('events.amazonaws.com')],
        actions: ['sns:Publish'],
        resources: [topic.topicArn],
      }),
    );
    // The rules get the topic by ARN: with the topic itself, the CDK also lets EventBridge use the key with no
    // condition, which cancels the condition of `AlertsEncrypt`.
    const alertTarget = new targets.SnsTopic(sns.Topic.fromTopicArn(this, 'AlertTarget', topic.topicArn));
    const bus = new events.EventBus(this, 'AlertBus', { eventBusName: ALERT_BUS_NAME });
    new events.CfnEventBusPolicy(this, 'AlertBusFromOrganization', {
      eventBusName: bus.eventBusName,
      statementId: 'organization-accounts',
      statement: {
        Effect: 'Allow',
        Principal: '*',
        Action: 'events:PutEvents',
        Resource: bus.eventBusArn,
        Condition: { StringEquals: { 'aws:PrincipalOrgID': config.organizationId } },
      },
    });
    new events.Rule(this, 'ForwardedAlerts', {
      ruleName: 'mfp-security-forwarded-alerts',
      eventBus: bus,
      eventPattern: { account: [{ prefix: '' }] as unknown as string[] },
      targets: [alertTarget],
    });
    new events.Rule(this, 'GuardDutyHighFindings', {
      ruleName: 'mfp-security-guardduty-high',
      eventPattern: { source: ['aws.guardduty'], detailType: ['GuardDuty Finding'], detail: { severity: [{ numeric: ['>=', 7] }] } },
      targets: [alertTarget],
    });

    // GuardDuty for the whole organization.
    const guardDutyPolicy = AwsCustomResourcePolicy.fromStatements([
      new iam.PolicyStatement({
        actions: ['guardduty:CreateDetector', 'guardduty:ListDetectors', 'guardduty:UpdateOrganizationConfiguration', 'iam:CreateServiceLinkedRole'],
        resources: ['*'],
      }),
    ]);
    const detector = new AwsCustomResource(this, 'GuardDutyDetector', {
      onCreate: {
        service: 'GuardDuty',
        action: 'createDetector',
        parameters: { Enable: true, FindingPublishingFrequency: 'SIX_HOURS' },
        physicalResourceId: PhysicalResourceId.of('guardduty-detector'),
        // The delegation may already have enabled GuardDuty in this account.
        ignoreErrorCodesMatching: 'BadRequestException',
      },
      policy: guardDutyPolicy,
      installLatestAwsSdk: false,
    });
    const detectorId = new AwsCustomResource(this, 'GuardDutyDetectorId', {
      onUpdate: {
        service: 'GuardDuty',
        action: 'listDetectors',
        parameters: {},
        physicalResourceId: PhysicalResourceId.of('guardduty-detector-id'),
        outputPaths: ['DetectorIds.0'],
      },
      policy: guardDutyPolicy,
      installLatestAwsSdk: false,
    });
    detectorId.node.addDependency(detector);
    const autoEnable = config.security.guardDutyExtraProtections ? 'ALL' : 'NONE';
    const organizationConfiguration = {
      service: 'GuardDuty',
      action: 'updateOrganizationConfiguration',
      parameters: {
        DetectorId: detectorId.getResponseField('DetectorIds.0'),
        AutoEnableOrganizationMembers: 'ALL',
        Features: GUARDDUTY_FEATURES.map((name) => ({ Name: name, AutoEnable: autoEnable })),
      },
      physicalResourceId: PhysicalResourceId.of('guardduty-organization-configuration'),
    };
    new AwsCustomResource(this, 'GuardDutyOrganization', {
      onCreate: organizationConfiguration,
      onUpdate: organizationConfiguration,
      policy: guardDutyPolicy,
      installLatestAwsSdk: false,
    });

    // IAM Access Analyzer: external access to the organization's resources.
    new accessanalyzer.CfnAnalyzer(this, 'OrganizationAnalyzer', { analyzerName: 'mfp-organization', type: 'ORGANIZATION' });

    for (const audit of [bucket, ...backofficeAudit]) {
      Validations.of(audit).acknowledge({
        id: 'AwsSolutions-S1',
        reason: 'The trail bucket is the audit record itself; server access logs would only add cost.',
      });
    }
    Validations.of(this).acknowledge(
      { id: 'AwsSolutions-IAM4', reason: 'AwsCustomResource functions use AWSLambdaBasicExecutionRole.' },
      { id: 'AwsSolutions-IAM5', reason: 'GuardDuty organization calls have no resource-level permissions.' },
      { id: 'AwsSolutions-L1', reason: 'The AwsCustomResource runtime is chosen by aws-cdk-lib.' },
    );
  }
}
