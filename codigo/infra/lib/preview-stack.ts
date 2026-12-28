// `mfp-<env>-preview`: a stopgap web origin on Amplify Hosting (`https://<branch>.<app id>.amplifyapp.com`) while
// CloudFront cannot be used in the account (AWS account verification pending). It serves the same files as the edge
// (landing at `/`, web-app shell at `/app/`, remotes at `/app/remotes/<id>/`) and proxies `/api/*` to the HTTP API.
// Both environments deploy it in the pipeline with the landing and the web-app: dev on its own zone, prod on the apex,
// whose records go in the apex zone of mfp-shared (AmplifyApexDomain). Remove it once the edge is up.
import { CfnOutput, Stack, type StackProps } from 'aws-cdk-lib';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { amplifyApexDomain } from './amplify-apex-domain.ts';
import { publishSite, siteBucket } from './amplify-site.ts';
import type { ApexZoneRef } from './apex-zone.ts';
import { MEMBER_MCP_PATHS, memberMcpDocuments } from './member-mcp-login.ts';
import { webDist } from './paths.ts';
import { amplifyCustomHeaders, NO_INDEX_ROBOTS, noIndex } from './web-headers.ts';

export interface PreviewStackProps extends StackProps {
  /** Built in this stack's scope: its values come from SSM parameters, not from cross-stack exports. */
  readonly runtimeConfig: (scope: Construct) => { readonly landing: object; readonly webApp: object };
  /** Origin of the assistant's API, in the environments that have it. */
  readonly agentOrigin?: (scope: Construct) => string;
  /** Where the photos of the assistant are sent, in the environments that have it. */
  readonly photoOrigin?: string;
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
      customHeaders: amplifyCustomHeaders(config, { agentOrigin: props.agentOrigin?.(this), photoOrigin: props.photoOrigin, microphone: true }),
      // First match wins: API proxy, MCP server of the members with the document that says where to sign in, invite fallback, web-app SPA routes (when served), then the landing 404 page.
      customRules: [
        { source: '/api/<*>', target: `https://${apiDomain}/api/<*>`, status: '200' },
        ...(config.auth.memberMcp ? MEMBER_MCP_PATHS.map((path) => ({ source: path, target: `https://${apiDomain}${path}`, status: '200' })) : []),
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

    const bucket = siteBucket(this);
    const deployments: s3deploy.BucketDeployment[] = [];
    const site = (name: string, dir: string, prefix: string, runtimeConfig?: object) => {
      // Outside prod the landing's robots.txt (Allow, prod sitemap) is replaced by one that disallows everything (LND-014).
      const robots = prefix === '' && noIndex(config);
      const sources = [s3deploy.Source.asset(dir, { exclude: ['config.json', ...(robots ? ['robots.txt', 'sitemap.xml'] : [])] })];
      if (robots) sources.push(s3deploy.Source.data('robots.txt', NO_INDEX_ROBOTS));
      if (runtimeConfig) sources.push(s3deploy.Source.jsonData('config.json', runtimeConfig));
      if (prefix === '') for (const [path, document] of Object.entries(memberMcpDocuments(config))) sources.push(s3deploy.Source.jsonData(path, document));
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

    const publish = publishSite(this, { app, branch, bucket, deployments, version: props.version });
    if (props.apexDomain) amplifyApexDomain(this, config, { app, branch: BRANCH, zone: props.apexDomain, domain: props.apexDomain.name, prefixes: ['', 'www'], functionPrefix: `mfp-${config.name}-preview-domain`, after: publish });

    new CfnOutput(this, 'Url', { value: this.origin });
    new CfnOutput(this, 'AppId', { value: app.attrAppId });
  }
}
