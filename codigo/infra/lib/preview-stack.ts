// `mfp-<env>-preview`: a stopgap web origin on Amplify Hosting (`https://<branch>.<app id>.amplifyapp.com`) while
// CloudFront cannot be used in the account (AWS account verification pending). It serves the same files as the edge
// (landing at `/`, web-app shell at `/app/`, remotes at `/app/remotes/<id>/`) and proxies `/api/*` to the HTTP API.
// Deployed by hand with `-c preview=true` (the web builds are not part of the pipeline); remove it once the edge is up.
import { CfnOutput, Fn, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as cr from 'aws-cdk-lib/custom-resources';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { webDist } from './paths.ts';

export interface PreviewStackProps extends StackProps {
  /** Built in this stack's scope: its values come from SSM parameters, not from cross-stack exports. */
  readonly runtimeConfig: (scope: Construct) => { readonly landing: object; readonly webApp: object };
  readonly remotes: readonly string[];
  /** Changes on every publication so Amplify deploys the new files. */
  readonly version: string;
  /**
   * Custom domain of the environment (its own Route 53 zone in this account, where Amplify writes the records and the
   * certificate validation). Remove it before deploying the edge, which creates the same records.
   */
  readonly domain?: string;
}

const BRANCH = 'main';
const SECURITY_HEADERS = `customHeaders:
  - pattern: '**'
    headers:
      - key: Strict-Transport-Security
        value: max-age=31536000; includeSubDomains
      - key: X-Content-Type-Options
        value: nosniff
      - key: X-Frame-Options
        value: DENY
      - key: Referrer-Policy
        value: strict-origin-when-cross-origin
`;

export class PreviewStack extends Stack {
  readonly origin: string;

  constructor(scope: Construct, id: string, config: EnvConfig, props: PreviewStackProps) {
    super(scope, id, props);
    const apiId = ssm.StringParameter.valueForStringParameter(this, `/mfp/${config.name}/api/id`);
    const apiDomain = `${apiId}.execute-api.${this.region}.amazonaws.com`;
    const runtimeConfig = props.runtimeConfig(this);

    const app = new amplify.CfnApp(this, 'App', {
      name: `mfp-${config.name}-preview`,
      description: `My Family Pal ${config.name}: stopgap web origin until CloudFront is available`,
      platform: 'WEB',
      customHeaders: SECURITY_HEADERS,
      // First match wins: API proxy, invite fallback, web-app SPA routes, then the landing 404 page.
      customRules: [
        { source: '/api/<*>', target: `https://${apiDomain}/api/<*>`, status: '200' },
        { source: '/invite/<*>', target: '/invite/index.html', status: '200' },
        { source: '</^\\/app(\\/[^.]*)?$/>', target: '/app/index.html', status: '200' },
        { source: '/<*>', target: '/404.html', status: '404' },
      ],
    });
    const branch = new amplify.CfnBranch(this, 'Branch', { appId: app.attrAppId, branchName: BRANCH, stage: 'DEVELOPMENT' });
    this.origin = `https://${BRANCH}.${app.attrDefaultDomain}`;
    if (props.domain) {
      const domain = new amplify.CfnDomain(this, 'Domain', {
        appId: app.attrAppId,
        domainName: props.domain,
        subDomainSettings: [{ branchName: BRANCH, prefix: '' }],
      });
      domain.addDependency(branch);
      new CfnOutput(this, 'DomainStatus', { value: domain.attrDomainStatus });
    }

    const bucket = new s3.Bucket(this, 'Site', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });
    const branchArn = Fn.join('', [app.attrArn, `/branches/${BRANCH}`]);
    // The two statements Amplify checks before a deployment from S3 (list the prefix, read its objects). Amplify's
    // check refuses an `aws:SourceArn` condition (tested 2026-12-13 with the branch and app ARNs), so they are scoped
    // to this account's Amplify only; the bucket holds nothing but the public site files.
    const fromBranch = { 'aws:SourceAccount': this.account };
    bucket.addToResourcePolicy(new iam.PolicyStatement({
      sid: 'AllowAmplifyToListPrefix',
      principals: [new iam.ServicePrincipal('amplify.amazonaws.com')],
      actions: ['s3:ListBucket'],
      resources: [bucket.bucketArn],
      conditions: { StringEquals: { ...fromBranch, 's3:prefix': 'site/' } },
    }));
    bucket.addToResourcePolicy(new iam.PolicyStatement({
      sid: 'AllowAmplifyToReadPrefix',
      principals: [new iam.ServicePrincipal('amplify.amazonaws.com')],
      actions: ['s3:GetObject'],
      resources: [bucket.arnForObjects('site/*')],
      conditions: { StringEquals: fromBranch },
    }));

    const deployments: s3deploy.BucketDeployment[] = [];
    const site = (name: string, dir: string, prefix: string, runtimeConfig?: object) => {
      const sources = [s3deploy.Source.asset(dir, { exclude: ['config.json'] })];
      if (runtimeConfig) sources.push(s3deploy.Source.jsonData('config.json', runtimeConfig));
      deployments.push(new s3deploy.BucketDeployment(this, name, {
        destinationBucket: bucket,
        destinationKeyPrefix: `site/${prefix}`,
        sources,
        prune: false,
        memoryLimit: 512,
      }));
    };
    site('Landing', webDist('landing-page'), '', runtimeConfig.landing);
    site('Shell', webDist('web-app/shell'), 'app/', runtimeConfig.webApp);
    for (const remote of props.remotes) site(`Remote${remote}`, webDist(`web-app/modules/${remote}`), `app/remotes/${remote}/`);

    const start = {
      service: 'Amplify',
      action: 'startDeployment',
      parameters: { appId: app.attrAppId, branchName: BRANCH, sourceUrl: `s3://${bucket.bucketName}/site/`, sourceUrlType: 'BUCKET_PREFIX' },
      physicalResourceId: cr.PhysicalResourceId.of(`${BRANCH}-${props.version}`),
    };
    const publish = new cr.AwsCustomResource(this, 'Publish', {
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

    new CfnOutput(this, 'Url', { value: this.origin });
    new CfnOutput(this, 'AppId', { value: app.attrAppId });
  }
}
