// Files of a site on Amplify Hosting without a repository: a bucket, and a deployment of its `site/` prefix at every
// publication. Shared by the two stopgap origins (PreviewStack and BackofficeWebStack) while CloudFront is blocked.
import { Fn, RemovalPolicy, type Stack } from 'aws-cdk-lib';
import type * as amplify from 'aws-cdk-lib/aws-amplify';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import type * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cr from 'aws-cdk-lib/custom-resources';

/** Bucket Amplify reads the site from: every file goes under `site/`. */
export function siteBucket(stack: Stack): s3.Bucket {
  const bucket = new s3.Bucket(stack, 'Site', {
    blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
    encryption: s3.BucketEncryption.S3_MANAGED,
    enforceSSL: true,
    removalPolicy: RemovalPolicy.DESTROY,
    autoDeleteObjects: true,
  });
  // The two statements Amplify checks before a deployment from S3 (list the prefix, read its objects). Amplify's
  // check refuses an `aws:SourceArn` condition (tested 2026-12-13 with the branch and app ARNs), so they are scoped
  // to this account's Amplify only; the bucket holds nothing but the public site files.
  const fromAccount = { 'aws:SourceAccount': stack.account };
  bucket.addToResourcePolicy(new iam.PolicyStatement({
    sid: 'AllowAmplifyToListPrefix',
    principals: [new iam.ServicePrincipal('amplify.amazonaws.com')],
    actions: ['s3:ListBucket'],
    resources: [bucket.bucketArn],
    conditions: { StringEquals: { ...fromAccount, 's3:prefix': 'site/' } },
  }));
  bucket.addToResourcePolicy(new iam.PolicyStatement({
    sid: 'AllowAmplifyToReadPrefix',
    principals: [new iam.ServicePrincipal('amplify.amazonaws.com')],
    actions: ['s3:GetObject'],
    resources: [bucket.arnForObjects('site/*')],
    conditions: { StringEquals: fromAccount },
  }));
  return bucket;
}

export interface SitePublication {
  readonly app: amplify.CfnApp;
  readonly branch: amplify.CfnBranch;
  readonly bucket: s3.Bucket;
  readonly deployments: readonly s3deploy.BucketDeployment[];
  /** Changes on every publication so Amplify deploys the new files. */
  readonly version: string;
}

/** Starts the Amplify deployment once the files are in the bucket. */
export function publishSite(stack: Stack, { app, branch, bucket, deployments, version }: SitePublication): cr.AwsCustomResource {
  const { branchName } = branch;
  const branchArn = Fn.join('', [app.attrArn, `/branches/${branchName}`]);
  const start = {
    service: 'Amplify',
    action: 'startDeployment',
    parameters: { appId: app.attrAppId, branchName, sourceUrl: `s3://${bucket.bucketName}/site/`, sourceUrlType: 'BUCKET_PREFIX' },
    physicalResourceId: cr.PhysicalResourceId.of(`${branchName}-${version}`),
  };
  const publish = new cr.AwsCustomResource(stack, 'Publish', {
    onCreate: start,
    onUpdate: start,
    installLatestAwsSdk: false,
    policy: cr.AwsCustomResourcePolicy.fromStatements([
      new iam.PolicyStatement({ actions: ['amplify:StartDeployment'], resources: [Fn.join('', [branchArn, '/*']), branchArn] }),
      // The caller must be able to read the bucket policy and the files: Amplify checks both before deploying.
      new iam.PolicyStatement({
        actions: ['s3:GetObject', 's3:ListBucket', 's3:GetBucketPolicy', 's3:GetBucketLocation'],
        resources: [bucket.bucketArn, bucket.arnForObjects('*')],
      }),
    ]),
  });
  publish.node.addDependency(branch, ...deployments);
  if (bucket.policy) publish.node.addDependency(bucket.policy);
  return publish;
}
