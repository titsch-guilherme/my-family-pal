// `mfp-<env>-backoffice-web`: the dashboard of the operators (web-admin-app) on Amplify Hosting, on a host of its own
// (`admin.<environment>`, ADR-0003), with the management API on the same origin at `/api`. Stopgap until CloudFront is
// available, like PreviewStack; remove it before the edge serves the same host.
import { CfnOutput, Stack, type StackProps } from 'aws-cdk-lib';
import * as amplify from 'aws-cdk-lib/aws-amplify';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { amplifyApexDomain } from './amplify-apex-domain.ts';
import { publishSite, siteBucket } from './amplify-site.ts';
import type { ApexZoneRef } from './apex-zone.ts';
import { webDist } from './paths.ts';
import { amplifyCustomHeaders, cognitoLoginOrigin, NO_INDEX_ROBOTS } from './web-headers.ts';

/** Written by the stacks that own the resources and read at deploy, so nothing here depends on their exports. */
export const backofficeApiParameter = (env: string): string => `/mfp/${env}/backoffice/api-id`;
export const backofficeClientParameter = (env: string): string => `/mfp/${env}/backoffice/web-client-id`;
export const catalogFilesParameter = (env: string): string => `/mfp/${env}/backoffice/catalog-files-bucket`;

const BRANCH = 'main';

export interface BackofficeWebStackProps extends StackProps {
  /** Host of the dashboard. */
  readonly domain: string;
  /** Zone of the host when it is the apex zone of mfp-shared (prod). Absent = a zone of this account, where Amplify writes the records. */
  readonly apexZone?: ApexZoneRef;
  readonly version: string;
}

export class BackofficeWebStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, backoffice: NonNullable<EnvConfig['backoffice']>, props: BackofficeWebStackProps) {
    super(scope, id, props);
    const parameter = (name: string) => ssm.StringParameter.valueForStringParameter(this, name);
    const apiDomain = `${parameter(backofficeApiParameter(config.name))}.execute-api.${this.region}.amazonaws.com`;

    // The files of the catalog batches (RF-BKO-CATBASE-002) go from the page straight to their bucket.
    const catalogFiles = `https://${parameter(catalogFilesParameter(config.name))}.s3.${this.region}.amazonaws.com`;

    const app = new amplify.CfnApp(this, 'App', {
      name: `mfp-${config.name}-backoffice`,
      description: `My Family Pal ${config.name}: stopgap origin of the backoffice until CloudFront is available`,
      platform: 'WEB',
      customHeaders: amplifyCustomHeaders(config, { cognitoPrefix: backoffice.cognitoPrefix, uploadOrigins: [catalogFiles], noIndex: true }),
      // First match wins: the API, the MCP server with the document that says where to sign in, then the routes of the app. A missing file (with an extension) stays a 404.
      customRules: [
        { source: '/api/<*>', target: `https://${apiDomain}/api/<*>`, status: '200' },
        ...['/mcp', '/.well-known/oauth-protected-resource/mcp'].map((path) => ({ source: path, target: `https://${apiDomain}${path}`, status: '200' })),
        { source: '</^\\/[^.]*$/>', target: '/index.html', status: '200' },
      ],
    });
    const branch = new amplify.CfnBranch(this, 'Branch', {
      appId: app.attrAppId,
      branchName: BRANCH,
      stage: config.name === 'prod' ? 'PRODUCTION' : 'DEVELOPMENT',
    });

    const bucket = siteBucket(this);
    const files = new s3deploy.BucketDeployment(this, 'Files', {
      destinationBucket: bucket,
      destinationKeyPrefix: 'site/',
      sources: [
        s3deploy.Source.asset(webDist('web-admin-app'), { exclude: ['config.json'] }),
        s3deploy.Source.data('robots.txt', NO_INDEX_ROBOTS),
        s3deploy.Source.jsonData('config.json', {
          environment: config.name,
          apiBaseUrl: '',
          agentBaseUrl: '',
          auth: {
            mode: 'cognito',
            domain: cognitoLoginOrigin(config, backoffice.cognitoPrefix),
            clientId: parameter(backofficeClientParameter(config.name)),
            redirectPath: '/auth/callback',
            logoutPath: '/',
            // The last one lets the management API count the operator's own passkeys with the operator's token.
            scopes: ['openid', 'email', 'profile', 'aws.cognito.signin.user.admin'],
          },
          remotes: {},
          flags: {},
          telemetry: { sink: 'none', sampleRate: 0 },
        }),
      ],
      // A page still open can load the chunks it knows.
      prune: false,
      memoryLimit: 512,
    });
    const publish = publishSite(this, { app, branch, bucket, deployments: [files], version: props.version });

    new CfnOutput(this, 'Url', { value: `https://${props.domain}` });
    if (props.apexZone) {
      amplifyApexDomain(this, config, { app, branch: BRANCH, zone: props.apexZone, domain: props.domain, prefixes: [''], functionPrefix: `mfp-${config.name}-backoffice-domain`, after: publish });
      return;
    }
    const domain = new amplify.CfnDomain(this, 'Domain', {
      appId: app.attrAppId,
      domainName: props.domain,
      subDomainSettings: [{ branchName: BRANCH, prefix: '' }],
    });
    domain.addDependency(branch);
    new CfnOutput(this, 'DomainStatus', { value: domain.attrDomainStatus });
  }
}
