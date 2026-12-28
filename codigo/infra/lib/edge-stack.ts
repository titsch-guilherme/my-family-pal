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
import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { MEMBER_MCP_PATHS } from './member-mcp-login.ts';
import { webDist } from './paths.ts';
import { contentSecurityPolicy, NO_INDEX_HEADER, NO_INDEX_ROBOTS, noIndex, permissionsPolicy } from './web-headers.ts';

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
/** S3 metadata of the landing 404 pages; the viewer-response function turns it into the 404 status. */
const NOT_FOUND_METADATA = 'mfp-status';
const NOT_FOUND_PAGES = ['404.html', 'pt-br/404.html'];

/** `/<path>/index.html` of every pre-rendered landing page, read from the build at synth. */
export const landingPages = (dir: string): string[] => {
  if (!existsSync(dir)) return [];
  const pages: string[] = [];
  const walk = (folder: string) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (entry.isDirectory()) walk(join(folder, entry.name));
      else if (entry.name === 'index.html') pages.push(`/${relative(dir, join(folder, entry.name)).split(sep).join('/')}`);
    }
  };
  walk(dir);
  return pages.sort();
};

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

    // Landing (ADR-0023): pre-rendered folders; `/x` -> `/x/index.html`, `/invite/<token>` -> `/invite/index.html`. A page
    // the build did not render goes to the 404 page of its language (RN-LND-INEXISTENTE-002, LND-012). The 404 is decided
    // here and not by `errorResponses`, which would also replace the 403/404 answers of the API (LND-013).
    const pages = landingPages(webDist('landing-page'));
    const landingRewrite = new cloudfront.Function(this, 'LandingRewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
var PAGES = ${JSON.stringify(Object.fromEntries(pages.map((page) => [page, 1])))};
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri.indexOf('/invite/') === 0) { request.uri = '/invite/index.html'; return request; }
  if (uri.charAt(uri.length - 1) === '/') { uri = uri + 'index.html'; }
  else if (uri.substring(uri.lastIndexOf('/') + 1).indexOf('.') === -1) { uri = uri + '/index.html'; }
  if (uri.slice(-11) === '/index.html' && !PAGES[uri]) { uri = uri.indexOf('/pt-br/') === 0 ? '/pt-br/404.html' : '/404.html'; }
  request.uri = uri;
  return request;
}`),
    });
    // The 404 pages carry their status as S3 metadata (published below): the viewer gets 404, not 200.
    const notFoundStatus = new cloudfront.Function(this, 'NotFoundStatus', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var response = event.response;
  var marker = response.headers['x-amz-meta-${NOT_FOUND_METADATA}'];
  if (marker && marker.value === '404') {
    response.statusCode = 404;
    response.statusDescription = 'Not Found';
    delete response.headers['x-amz-meta-${NOT_FOUND_METADATA}'];
  }
  return response;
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

    // LIST too, so a missing file is a 404 from S3 and not a 403 (there is no `errorResponses` to remap it).
    const siteOrigin = origins.S3BucketOrigin.withOriginAccessControl(bucket, { originAccessLevels: [cloudfront.AccessLevel.READ, cloudfront.AccessLevel.LIST] });
    const securityHeaders = new cloudfront.ResponseHeadersPolicy(this, 'SecurityHeaders', {
      // Same headers as the Amplify stopgap (web-headers.ts): CSP (TRV-015) and, outside prod, noindex (LND-014).
      securityHeadersBehavior: {
        contentSecurityPolicy: { contentSecurityPolicy: contentSecurityPolicy(config), override: true },
        strictTransportSecurity: { accessControlMaxAge: Duration.days(365), includeSubdomains: true, override: true },
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: cloudfront.HeadersFrameOption.DENY, override: true },
        referrerPolicy: { referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN, override: true },
      },
      customHeadersBehavior: {
        customHeaders: [
          { header: 'Permissions-Policy', value: permissionsPolicy({ microphone: true }), override: true },
          ...(noIndex(config) ? [{ header: 'X-Robots-Tag', value: NO_INDEX_HEADER, override: true }] : []),
        ],
      },
    });
    const apiDomain = `${props.api.apiId}.execute-api.${this.region}.amazonaws.com`;

    const toApi: cloudfront.BehaviorOptions = {
      origin: new origins.HttpOrigin(apiDomain),
      viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
      allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
      cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
      originRequestPolicy: cloudfront.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
      responseHeadersPolicy: securityHeaders,
    };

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
        functionAssociations: [
          { function: landingRewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST },
          { function: notFoundStatus, eventType: cloudfront.FunctionEventType.VIEWER_RESPONSE },
        ],
      },
      additionalBehaviors: {
        // The MCP server of the members is on the same API, with the document that says where to sign in (ADR-0084).
        ...Object.fromEntries(['/api/*', ...(config.auth.memberMcp ? MEMBER_MCP_PATHS : [])].map((path) => [path, toApi])),
        '/app/*': {
          origin: siteOrigin,
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          responseHeadersPolicy: securityHeaders,
          functionAssociations: [{ function: appRewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
        },
      },
      // No `errorResponses`: they apply to the whole distribution, `/api/*` included (LND-013). A missing file comes back
      // from S3 as 404 (the origin access control may list the bucket).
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

    // Landing files published apart: the 404 pages with their status metadata and, outside prod, a robots.txt that
    // disallows everything instead of the build's (LND-014).
    const robots = noIndex(config);
    const landingApart = [...NOT_FOUND_PAGES, ...(robots ? ['robots.txt', 'sitemap.xml'] : [])];
    const site = (dir: string, prefix: string, runtimeConfig?: object) => {
      const name = prefix.replace(/[^a-z0-9]/gi, '') || 'Landing';
      publish(`${name}Assets`, [s3deploy.Source.asset(dir)], prefix, IMMUTABLE, ['*'], ['assets/*']);
      publish(`${name}Files`, [s3deploy.Source.asset(dir)], prefix, NO_CACHE, ['assets/*', 'config.json', ...(prefix ? [] : landingApart)]);
      if (runtimeConfig) publish(`${name}Config`, [s3deploy.Source.jsonData('config.json', runtimeConfig)], prefix, NO_CACHE);
    };
    site(webDist('landing-page'), '', props.runtimeConfig.landing);
    new s3deploy.BucketDeployment(this, 'LandingNotFound', {
      destinationBucket: bucket,
      sources: [s3deploy.Source.asset(webDist('landing-page'))],
      prune: false,
      exclude: ['*'],
      include: NOT_FOUND_PAGES,
      metadata: { [NOT_FOUND_METADATA]: '404' },
      cacheControl: [s3deploy.CacheControl.fromString(NO_CACHE)],
      distribution,
      distributionPaths: NOT_FOUND_PAGES.map((page) => `/${page}`),
      memoryLimit: 512,
    });
    if (robots) publish('LandingRobots', [s3deploy.Source.data('robots.txt', NO_INDEX_ROBOTS)], '', NO_CACHE);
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
