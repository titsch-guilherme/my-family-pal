// `mfp-<env>-preview`: a stopgap web origin on Amplify Hosting (`https://<branch>.<app id>.amplifyapp.com`) while
// CloudFront cannot be used in the account (AWS account verification pending). It serves the same files as the edge
// (landing at `/`, web-app shell at `/app/`, remotes at `/app/remotes/<id>/`) and proxies `/api/*` to the HTTP API.
// Both environments deploy it in the pipeline with the landing and the web-app: dev on its own zone, prod on the apex,
// whose records go in the apex zone of mfp-shared (AmplifyApexDomain). Remove it once the edge is up.
import { CfnOutput, CustomResource, Duration, Fn, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as cr from 'aws-cdk-lib/custom-resources';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import type { ApexZoneRef } from './apex-zone.ts';
import { infraFunction, webDist } from './paths.ts';
import { retainInProd } from './removal.ts';
import { amplifyCustomHeaders, NO_INDEX_ROBOTS, noIndex } from './web-headers.ts';

export interface PreviewStackProps extends StackProps {
  /** Built in this stack's scope: its values come from SSM parameters, not from cross-stack exports. */
  readonly runtimeConfig: (scope: Construct) => { readonly landing: object; readonly webApp: object };
  /** Origin of the assistant's API, in the environments that have it. */
  readonly agentOrigin?: (scope: Construct) => string;
  /** Serves the web-app shell and remotes at `/app/` (dev); without it, only the landing (prod, waitlist mode). */
  readonly webApp: boolean;
  readonly remotes: readonly string[];
  /** Changes on every publication so Amplify deploys the new files. */
  readonly version: string;
  /**
   * Custom domain of the environment (its own Route 53 zone in this account, where Amplify writes the records and the
   * certificate validation). Remove it before deploying the edge, which creates the same records.
   */
  readonly domain?: string;
  /** Custom domain whose zone is the apex zone of mfp-shared (prod): apex and `www`, records written by the writer role. */
  readonly apexDomain?: ApexZoneRef;
}

const BRANCH = 'main';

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
      // Same headers as the edge, CSP included (TRV-015); outside prod, X-Robots-Tag noindex (LND-014).
      customHeaders: amplifyCustomHeaders(config, props.agentOrigin?.(this)),
      // First match wins: API proxy, invite fallback, web-app SPA routes (when served), then the landing 404 page.
      customRules: [
        { source: '/api/<*>', target: `https://${apiDomain}/api/<*>`, status: '200' },
        { source: '/invite/<*>', target: '/invite/index.html', status: '200' },
        ...(props.webApp ? [{ source: '</^\\/app(\\/[^.]*)?$/>', target: '/app/index.html', status: '200' }] : []),
        // A missing page under /pt-br/ gets the pt-BR 404 page, so the client hydrates the page it renders (LND-012).
        // `404-200` is Amplify's rewrite: the address stays and the answer is a real 404. Plain `404` is a redirect
        // (302 to the page, which then answers 200), so a missing address looked like a page that exists
        // (RF-LND-INEXISTENTE-001, DIV-175).
        { source: '/pt-br/<*>', target: '/pt-br/404.html', status: '404-200' },
        { source: '/<*>', target: '/404.html', status: '404-200' },
      ],
    });
    const branch = new amplify.CfnBranch(this, 'Branch', {
      appId: app.attrAppId,
      branchName: BRANCH,
      stage: config.name === 'prod' ? 'PRODUCTION' : 'DEVELOPMENT',
    });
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
      // Outside prod the landing's robots.txt (Allow, prod sitemap) is replaced by one that disallows everything (LND-014).
      const robots = prefix === '' && noIndex(config);
      const sources = [s3deploy.Source.asset(dir, { exclude: ['config.json', ...(robots ? ['robots.txt', 'sitemap.xml'] : [])] })];
      if (robots) sources.push(s3deploy.Source.data('robots.txt', NO_INDEX_ROBOTS));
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
    if (props.webApp) {
      site('Shell', webDist('web-app/shell'), 'app/', runtimeConfig.webApp);
      for (const remote of props.remotes) site(`Remote${remote}`, webDist(`web-app/modules/${remote}`), `app/remotes/${remote}/`);
      // The deployments above keep old files (prune: false), so a page still open can load the chunks it knows. A module
      // hidden after it was published would stay reachable that way (DEC-167, TRV-006): this deployment prunes every
      // folder under `app/remotes/` but the published ones.
      deployments.push(new s3deploy.BucketDeployment(this, 'RemotesPrune', {
        destinationBucket: bucket,
        destinationKeyPrefix: 'site/app/remotes/',
        sources: [s3deploy.Source.jsonData('published.json', props.remotes)],
        prune: true,
        exclude: props.remotes.map((remote) => `${remote}/*`),
        memoryLimit: 512,
      }));
    }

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

    if (props.apexDomain) this.apexDomain(config, app, props.apexDomain, publish);

    new CfnOutput(this, 'Url', { value: this.origin });
    new CfnOutput(this, 'AppId', { value: app.attrAppId });
  }

  /**
   * Apex and `www` of the environment on Amplify when the zone is in mfp-shared: a Provider (onEvent + isComplete, up to
   * 2 hours while the certificate validates) creates the association and writes the records through the writer role.
   */
  private apexDomain(config: EnvConfig, app: amplify.CfnApp, zone: ApexZoneRef, after: Construct): void {
    const name = `mfp-${config.name}-preview-domain`;
    const handler = (id: string, entry: 'onEvent' | 'isComplete') =>
      new lambda.Function(this, id, {
        functionName: `${name}-${entry.toLowerCase()}`,
        runtime: lambda.Runtime.NODEJS_26_X,
        architecture: lambda.Architecture.ARM_64,
        tracing: lambda.Tracing.ACTIVE,
        code: lambda.Code.fromAsset(infraFunction('amplify-apex-domain')),
        handler: `index.${entry}`,
        memorySize: 256,
        timeout: Duration.minutes(2),
        logGroup: new logs.LogGroup(this, `${id}Logs`, {
          logGroupName: `/aws/lambda/${name}-${entry.toLowerCase()}`,
          retention: config.observability.logRetentionDays,
          removalPolicy: retainInProd(config),
        }),
      });
    const onEvent = handler('DomainOnEvent', 'onEvent');
    const isComplete = handler('DomainIsComplete', 'isComplete');
    const domainArn = Fn.join('', [app.attrArn, '/domains/*']);
    for (const fn of [onEvent, isComplete]) {
      fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['amplify:GetDomainAssociation', 'amplify:CreateDomainAssociation', 'amplify:UpdateDomainAssociation', 'amplify:DeleteDomainAssociation'], resources: [app.attrArn, domainArn] }));
      fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['sts:AssumeRole'], resources: [zone.writerRoleArn] }));
    }
    // Amplify checks, with the permissions of whoever created the association, whether the domain has a hosted zone in
    // this account (`route53:ListHostedZones`, account-wide only). The Amplify-managed certificate needs no ACM
    // permission of the caller (checked in dev on 2026-12-13, DEC-163).
    onEvent.addToRolePolicy(new iam.PolicyStatement({ actions: ['route53:ListHostedZones'], resources: ['*'] }));
    // `CustomResourceProvider` prefix: the framework functions of the provider are CDK's own (ObservabilityGuard scope).
    const provider = new cr.Provider(this, 'CustomResourceProviderApexDomain', {
      onEventHandler: onEvent,
      isCompleteHandler: isComplete,
      queryInterval: Duration.minutes(1),
      totalTimeout: Duration.hours(2),
      logGroup: new logs.LogGroup(this, 'DomainProviderLogs', { retention: config.observability.logRetentionDays, removalPolicy: retainInProd(config) }),
    });
    const domain = new CustomResource(this, 'ApexDomain', {
      serviceToken: provider.serviceToken,
      resourceType: 'Custom::AmplifyApexDomain',
      properties: { AppId: app.attrAppId, DomainName: zone.name, BranchName: BRANCH, Prefixes: ['', 'www'], WriterRoleArn: zone.writerRoleArn },
    });
    // The branch must have its first deployment before the domain points at it.
    domain.node.addDependency(after);
    new CfnOutput(this, 'DomainStatus', { value: domain.getAttString('Status') });
  }
}
