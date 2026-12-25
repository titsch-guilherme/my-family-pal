// Response headers, 404 pages and indexing of the web origins (Amplify stopgap and CloudFront edge): TRV-015, LND-012,
// LND-013 and LND-014 of code review cr01. Needs the landing build, as the environment synth does.
import { App, Stack } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import * as route53 from 'aws-cdk-lib/aws-route53';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { EdgeStack, landingPages } from '../lib/edge-stack.ts';
import { webDist } from '../lib/paths.ts';
import { PreviewStack } from '../lib/preview-stack.ts';
import { contentSecurityPolicy } from '../lib/web-headers.ts';

const ACCOUNT = '111111111111';
const configs: Record<'dev' | 'prod', EnvConfig> = { dev: { ...dev, account: ACCOUNT }, prod: { ...prod, account: ACCOUNT } };
const env = { account: ACCOUNT, region: 'us-east-1' };

const preview = (name: 'dev' | 'prod') => {
  const app = new App();
  const stack = new PreviewStack(app, 'preview', configs[name], { env, remotes: ['family'], version: 'v1', webApp: true, runtimeConfig: () => ({ landing: {}, webApp: {} }) });
  return Template.fromStack(stack);
};

const edge = (name: 'dev' | 'prod') => {
  const app = new App();
  const base = new Stack(app, 'base', { env });
  const zone = new route53.HostedZone(base, 'Zone', { zoneName: 'example.com' });
  const api = new apigw.HttpApi(base, 'Api');
  return Template.fromStack(new EdgeStack(app, 'edge', configs[name], { env, zone, api, remotes: ['family'], runtimeConfig: { landing: {}, webApp: {} } }));
};

/** Runs the inline code of a CloudFront function (cloudfront-js-2.0 is plain ECMAScript for these handlers). */
const cloudfrontFunction = (template: Template, name: string) => {
  const found = Object.entries(template.findResources('AWS::CloudFront::Function')).find(([id]) => id.startsWith(name));
  const code = (found?.[1] as { Properties: { FunctionCode: string } }).Properties.FunctionCode;
  return new Function(`${code}; return handler;`)() as (event: unknown) => { uri?: string; statusCode?: number; headers?: Record<string, unknown> };
};

describe('Content-Security-Policy (TRV-015)', () => {
  it('allows scripts only from the site, and calls only to the site, the Cognito of the environment and RUM', () => {
    const csp = contentSecurityPolicy(configs.dev);
    expect(csp).toContain("script-src 'self';");
    expect(csp).not.toContain('unsafe-eval');
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain(
      "connect-src 'self' https://mfp-dev-auth.auth.us-east-1.amazoncognito.com https://cognito-idp.us-east-1.amazonaws.com https://dataplane.rum.us-east-1.amazonaws.com;",
    );
  });

  it('is served by the Amplify stopgap and by the edge, with the Permissions-Policy', () => {
    for (const name of ['dev', 'prod'] as const) {
      const headers = preview(name).findResources('AWS::Amplify::App');
      const yaml = (Object.values(headers)[0] as { Properties: { CustomHeaders: string } }).Properties.CustomHeaders;
      expect(yaml).toContain('Content-Security-Policy');
      expect(yaml).toContain('Permissions-Policy');
      // Only for the site itself: the assistant takes dictation (RF-IA-CONVERSA-015).
      expect(yaml).toContain('microphone=(self)');
      edge(name).hasResourceProperties('AWS::CloudFront::ResponseHeadersPolicy', {
        ResponseHeadersPolicyConfig: Match.objectLike({
          SecurityHeadersConfig: Match.objectLike({ ContentSecurityPolicy: { ContentSecurityPolicy: contentSecurityPolicy(configs[name]), Override: true } }),
        }),
      });
    }
  });
});

describe('indexing outside prod (LND-014)', () => {
  it('sends X-Robots-Tag noindex in dev, never in prod', () => {
    const yaml = (name: 'dev' | 'prod') => (Object.values(preview(name).findResources('AWS::Amplify::App'))[0] as { Properties: { CustomHeaders: string } }).Properties.CustomHeaders;
    expect(yaml('dev')).toContain('X-Robots-Tag');
    expect(yaml('prod')).not.toContain('X-Robots-Tag');
    const edgeHeaders = (name: 'dev' | 'prod') => JSON.stringify(edge(name).findResources('AWS::CloudFront::ResponseHeadersPolicy'));
    expect(edgeHeaders('dev')).toContain('"X-Robots-Tag"');
    expect(edgeHeaders('prod')).not.toContain('X-Robots-Tag');
  });

  it('publishes a robots.txt that disallows everything in dev (an extra source), the build one in prod', () => {
    const landingSources = (name: 'dev' | 'prod') => {
      const deployments = Object.entries(preview(name).findResources('Custom::CDKBucketDeployment'));
      const landing = deployments.find(([id]) => id.startsWith('Landing'))?.[1] as { Properties: { SourceObjectKeys: unknown[] } };
      return landing.Properties.SourceObjectKeys.length;
    };
    // Landing files + config.json, plus robots.txt in dev.
    expect(landingSources('dev')).toBe(landingSources('prod') + 1);
    expect(Object.keys(edge('dev').findResources('Custom::CDKBucketDeployment')).some((id) => id.startsWith('LandingRobots'))).toBe(true);
    expect(Object.keys(edge('prod').findResources('Custom::CDKBucketDeployment')).some((id) => id.startsWith('LandingRobots'))).toBe(false);
  });
});

describe('404 pages (LND-012, LND-013)', () => {
  it('sends a missing page under /pt-br/ to the pt-BR 404 page on Amplify, before the general rule', () => {
    const rules = (Object.values(preview('prod').findResources('AWS::Amplify::App'))[0] as { Properties: { CustomRules: Array<{ Source: string; Target: string }> } })
      .Properties.CustomRules;
    const ptBr = rules.findIndex((r) => r.Source === '/pt-br/<*>' && r.Target === '/pt-br/404.html');
    const general = rules.findIndex((r) => r.Source === '/<*>');
    expect(ptBr).toBeGreaterThanOrEqual(0);
    expect(ptBr).toBeLessThan(general);
  });

  it('answers a missing page in place with a 404 on Amplify, not with a redirect to a 200 page (DIV-175)', () => {
    for (const name of ['dev', 'prod'] as const) {
      const app = Object.values(preview(name).findResources('AWS::Amplify::App'))[0] as { Properties: { CustomRules: Array<{ Target: unknown; Status: string }> } };
      const notFound = app.Properties.CustomRules.filter((r) => String(r.Target).endsWith('404.html'));
      expect(notFound.map((r) => r.Status)).toEqual(['404-200', '404-200']);
    }
  });

  it('has no custom error response on the edge, so the API keeps its own 403/404 (LND-013)', () => {
    const distribution = Object.values(edge('prod').findResources('AWS::CloudFront::Distribution'))[0] as { Properties: { DistributionConfig: Record<string, unknown> } };
    expect(distribution.Properties.DistributionConfig).not.toHaveProperty('CustomErrorResponses');
  });

  it('rewrites a page the build did not render to the 404 page of its language, and keeps the real pages', () => {
    const rewrite = cloudfrontFunction(edge('prod'), 'LandingRewrite');
    const uri = (path: string) => rewrite({ request: { uri: path } }).uri;
    expect(landingPages(webDist('landing-page'))).toEqual(expect.arrayContaining(['/index.html', '/pt-br/index.html', '/privacy/index.html']));
    expect(uri('/')).toBe('/index.html');
    expect(uri('/privacy')).toBe('/privacy/index.html');
    expect(uri('/pt-br/privacy/')).toBe('/pt-br/privacy/index.html');
    expect(uri('/nothing-here')).toBe('/404.html');
    expect(uri('/pt-br/nothing-here')).toBe('/pt-br/404.html');
    expect(uri('/invite/abc')).toBe('/invite/index.html');
    expect(uri('/assets/app.js')).toBe('/assets/app.js');
  });

  it('answers the 404 pages with the 404 status, from their S3 metadata', () => {
    const t = edge('prod');
    const status = cloudfrontFunction(t, 'NotFoundStatus');
    expect(status({ response: { statusCode: 200, headers: { 'x-amz-meta-mfp-status': { value: '404' } } } })).toMatchObject({ statusCode: 404, headers: {} });
    expect(status({ response: { statusCode: 200, headers: {} } })).toMatchObject({ statusCode: 200 });
    t.hasResourceProperties('Custom::CDKBucketDeployment', { Include: ['404.html', 'pt-br/404.html'], UserMetadata: { 'mfp-status': '404' } });
  });
});
