// `mfp-shared-loads` (mfp-shared): the bucket of the load artifacts that do not fit in git (ADR-0074 item 2) and the role
// that publishes them. The files are reference data of public sources, without any personal data. The manifest in git has
// the key and the SHA-256 of each file, and the environments refuse a file that does not match.
import { Duration, RemovalPolicy, Stack, Validations, type StackProps } from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import { SnsAction } from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sns from 'aws-cdk-lib/aws-sns';
import type { Construct } from 'constructs';
import type { OrgConfig } from '../../envs/_org-schema.ts';
import { GITHUB_OIDC_HOST } from '../baseline/ci-access.ts';
import { loadBucketName } from './names.ts';

/** ~2,000 downloads of the open copy, about US$ 9 of data transfer (DEC-1715). */
const DOWNLOAD_ALARM_BYTES = 100e9;

export class SharedLoadStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const bucket = new s3.Bucket(this, 'Artifacts', {
      bucketName: loadBucketName(config.accounts.shared),
      versioned: true,
      // Public reference data: the S3 key is enough, and the environments read it without a grant on a KMS key.
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.RETAIN,
      lifecycleRules: [{ abortIncompleteMultipartUploadAfter: Duration.days(7), noncurrentVersionExpiration: Duration.days(30) }],
      metrics: [{ id: 'EntireBucket' }],
    });
    // Each account still says which of its roles may read (`lib/services/alimentacao-stack.ts`).
    bucket.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'EnvironmentsRead',
        principals: [new iam.AccountPrincipal(config.accounts.dev), new iam.AccountPrincipal(config.accounts.prod)],
        actions: ['s3:GetObject'],
        resources: [bucket.arnForObjects('*')],
      }),
    );

    // Anyone may download the open copy (RN-IDF-SOBRE-009), and the limit of its route does not count bytes: an e-mail
    // says when much more than usual left the bucket. It does not stop the downloads.
    const alarms = new sns.Topic(this, 'Alarms', { topicName: 'mfp-shared-alarms', displayName: 'My Family Pal shared alarms', enforceSSL: true });
    // `enforceSSL` writes a topic policy, which replaces the default one: without this, CloudWatch cannot publish.
    alarms.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'AlarmsPublish',
        principals: [new iam.ServicePrincipal('cloudwatch.amazonaws.com')],
        actions: ['sns:Publish'],
        resources: [alarms.topicArn],
        conditions: { StringEquals: { 'aws:SourceAccount': this.account } },
      }),
    );
    // Not `EmailSubscription`: it puts the address in the logical id, which the diff comment of the pull request shows.
    new sns.Subscription(this, 'AlarmsEmail', { topic: alarms, protocol: sns.SubscriptionProtocol.EMAIL, endpoint: config.billing.alertEmail });
    new cloudwatch.Alarm(this, 'DownloadVolume', {
      alarmName: 'mfp-shared-load-download-volume',
      alarmDescription: 'More than 100 GB of the load bucket downloaded in a day: check who is downloading the open copy (DEC-1715).',
      metric: new cloudwatch.Metric({
        namespace: 'AWS/S3',
        metricName: 'BytesDownloaded',
        dimensionsMap: { BucketName: bucket.bucketName, FilterId: 'EntireBucket' },
        statistic: 'Sum',
        period: Duration.days(1),
      }),
      threshold: DOWNLOAD_ALARM_BYTES,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    }).addAlarmAction(new SnsAction(alarms));

    // Only `publicar-carga.yml`, approved in the GitHub Environment of this account, and never to delete.
    const { owner, repo, ownerId, repoId } = config.github;
    const publisher = new iam.Role(this, 'Publisher', {
      roleName: 'mfp-load-publisher',
      description: 'GitHub Actions: writes the load artifacts of ADR-0074, only from the GitHub Environment platform.',
      maxSessionDuration: Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(`arn:${this.partition}:iam::${this.account}:oidc-provider/${GITHUB_OIDC_HOST}`, {
        StringEquals: {
          [`${GITHUB_OIDC_HOST}:aud`]: 'sts.amazonaws.com',
          [`${GITHUB_OIDC_HOST}:sub`]: [`repo:${owner}/${repo}`, `repo:${owner}@${ownerId}/${repo}@${repoId}`].map((r) => `${r}:environment:platform`),
        },
      }),
    });
    publisher.addToPolicy(new iam.PolicyStatement({ actions: ['s3:PutObject', 's3:AbortMultipartUpload'], resources: [bucket.arnForObjects('*')] }));

    Validations.of(bucket).acknowledge({ id: 'AwsSolutions-S1', reason: 'Reference data of public sources, read by two functions; an access log would only add cost.' });
    Validations.of(publisher).acknowledge({ id: 'AwsSolutions-IAM5', reason: 'Every object of the bucket is a load artifact, and each version has a new key.' });
  }
}
