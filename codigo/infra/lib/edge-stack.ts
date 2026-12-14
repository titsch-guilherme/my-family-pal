// `mfp-<env>-edge`: one origin per environment, routed by path (ADR-0003): CloudFront in front of the static site
// bucket (landing at `/`, web-app shell at `/app/`, remotes at `/app/remotes/<id>/`) and of the HTTP API (`/api/*`).
// The static files and the per-environment `config.json` (ADR-0004) are published by this stack too.
import { CfnOutput, Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import type * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { webDist } from './paths.ts';

export interface EdgeStackProps extends StackProps {
  readonly zone: route53.IHostedZone;
  readonly api: apigw.HttpApi;
  /** `config.json` of each app (no secrets, ADR-0004). */
  readonly runtimeConfig: { readonly landing: object; readonly webApp: object };
  /** Web-app remotes published under `/app/remotes/<id>/`. */
  readonly remotes: readonly string[];
}

const NO_CACHE = 'no-cache, max-age=0, must-revalidate';
const IMMUTABLE = 'public, max-age=31536000, immutable';

export class EdgeStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: EdgeStackProps) {
    super(scope, id, props);
    const host = new URL(config.domain.origin).hostname;

    const bucket = new s3.Bucket(this, 'Site', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    const certificate = new acm.Certificate(this, 'Certificate', {
      domainName: host,
      validation: acm.CertificateValidation.fromDns(props.zone),
    });

    // Landing (ADR-0023): pre-rendered folders; `/x` -> `/x/index.html`, `/invite/<token>` -> `/invite/index.html`.
    const landingRewrite = new cloudfront.Function(this, 'LandingRewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.indexOf('/invite/') === 0) { request.uri = '/invite/index.html'; return request; }
  if (uri.charAt(uri.length - 1) === '/') { request.uri = uri + 'index.html'; return request; }
  var last = uri.substring(uri.lastIndexOf('/') + 1);
  if (last.indexOf('.') === -1) { request.uri = uri + '/index.html'; }
  return request;
}`),
    });
    // Web-app (SPA): any route without an extension is the shell; files (chunks, manifests, config) are served as is.
    const appRewrite = new cloudfront.Function(this, 'AppRewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var request = event.request;
  var last = request.uri.substring(request.uri.lastIndexOf('/') + 1);
  if (last.indexOf('.') === -1) { request.uri = '/app/index.html'; }
  return request;
}`),
    });

    const siteOrigin = origins.S3BucketOrigin.withOriginAccessControl(bucket);
    const securityHeaders = new cloudfront.ResponseHeadersPolicy(this, 'SecurityHeaders', {
      securityHeadersBehavior: {
        strictTransportSecurity: { accessControlMaxAge: Duration.days(365), includeSubdomains: true, override: true },
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: cloudfront.HeadersFrameOption.DENY, override: true },
        referrerPolicy: { referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN, override: true },
      },
    });
    const apiDomain = `${props.api.apiId}.execute-api.${this.region}.amazonaws.com`;

    const distribution = new cloudfront.Distribution(this, 'Distribution', {
      comment: `mfp-${config.name}`,
      domainNames: [host],
      certificate,
      minimumProtocolVersion: cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: siteOrigin,
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        responseHeadersPolicy: securityHeaders,
        functionAssociations: [{ function: landingRewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
      },
      additionalBehaviors: {
        '/api/*': {
          origin: new origins.HttpOrigin(apiDomain),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
          responseHeadersPolicy: securityHeaders,
        },
        '/app/*': {
          origin: siteOrigin,
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          responseHeadersPolicy: securityHeaders,
          functionAssociations: [{ function: appRewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
        },
      },
      // Missing objects come back from S3 as 403 (no ListBucket): the landing 404 page, with the 404 status.
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 404, responsePagePath: '/404.html', ttl: Duration.minutes(1) },
        { httpStatus: 404, responseHttpStatus: 404, responsePagePath: '/404.html', ttl: Duration.minutes(1) },
      ],
    });

    new route53.ARecord(this, 'Alias', { zone: props.zone, recordName: host, target: route53.RecordTarget.fromAlias(new route53Targets.CloudFrontTarget(distribution)) });
    new route53.AaaaRecord(this, 'AliasV6', { zone: props.zone, recordName: host, target: route53.RecordTarget.fromAlias(new route53Targets.CloudFrontTarget(distribution)) });

    // Publication: hashed assets cached for a year; HTML, manifests and config.json always revalidated.
    const publish = (name: string, sources: s3deploy.ISource[], prefix: string, cacheControl: string, exclude: string[] = [], include: string[] = []) =>
      new s3deploy.BucketDeployment(this, name, {
        destinationBucket: bucket,
        destinationKeyPrefix: prefix,
        sources,
        prune: false,
        exclude,
        include,
        cacheControl: [s3deploy.CacheControl.fromString(cacheControl)],
        distribution,
        distributionPaths: prefix ? [`/${prefix}*`] : ['/*'],
        memoryLimit: 512,
      });

    const site = (dir: string, prefix: string, runtimeConfig?: object) => {
      const name = prefix.replace(/[^a-z0-9]/gi, '') || 'Landing';
      publish(`${name}Assets`, [s3deploy.Source.asset(dir)], prefix, IMMUTABLE, ['*'], ['assets/*']);
      publish(`${name}Files`, [s3deploy.Source.asset(dir)], prefix, NO_CACHE, ['assets/*', 'config.json']);
      if (runtimeConfig) publish(`${name}Config`, [s3deploy.Source.jsonData('config.json', runtimeConfig)], prefix, NO_CACHE);
    };
    site(webDist('landing-page'), '', props.runtimeConfig.landing);
    site(webDist('web-app/shell'), 'app/', props.runtimeConfig.webApp);
    for (const id of props.remotes) site(webDist(`web-app/modules/${id}`), `app/remotes/${id}/`);
    // The deployments above keep old files (prune: false) for pages still open; a module hidden after it was published
    // would stay reachable that way (DEC-167, TRV-006), so every folder under `app/remotes/` but the published ones goes.
    new s3deploy.BucketDeployment(this, 'RemotesPrune', {
      destinationBucket: bucket,
      destinationKeyPrefix: 'app/remotes/',
      sources: [s3deploy.Source.jsonData('published.json', props.remotes)],
      prune: true,
      exclude: props.remotes.map((id) => `${id}/*`),
      cacheControl: [s3deploy.CacheControl.fromString(NO_CACHE)],
      distribution,
      distributionPaths: ['/app/remotes/*'],
      memoryLimit: 512,
    });

    new CfnOutput(this, 'Url', { value: config.domain.origin });
    new CfnOutput(this, 'DistributionDomain', { value: distribution.distributionDomainName });
    new CfnOutput(this, 'BucketName', { value: bucket.bucketName });
  }
}
