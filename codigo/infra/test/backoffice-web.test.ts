// The dashboard of the operators on its own host (ADR-0003), with the management API on the same origin and a policy
// that only lets it talk to the operators' pool. Needs the web-admin-app build, as the environment synth does.
import { App } from 'aws-cdk-lib';
import { Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { BackofficeWebStack } from '../lib/backoffice-web-stack.ts';
import { recordSets } from '../lib/functions/amplify-apex-domain/records.mjs';

const config: EnvConfig = { ...dev, account: '111111111111' };
const { backoffice } = config;
if (!backoffice) throw new Error('dev has a backoffice.');

describe('dashboard of the backoffice', () => {
  const template = Template.fromStack(
    new BackofficeWebStack(new App(), 'web', config, backoffice, { env: { account: config.account, region: config.region }, domain: 'admin.dev.my-family-pal.com', version: 'v1' }),
  );
  const { CustomRules: rules, CustomHeaders } = Object.values(template.findResources('AWS::Amplify::App'))[0]!['Properties'] as {
    CustomRules: { Source: string; Target: unknown; Status: string }[];
    CustomHeaders: { 'Fn::Join': [string, (string | { Ref: string })[]] };
  };
  const headers = CustomHeaders['Fn::Join'][1].map((part) => (typeof part === 'string' ? part : `{${part.Ref}}`)).join('');

  it('is served on its own host, one the operators\' pool sends them back to', () => {
    template.hasResourceProperties('AWS::Amplify::Domain', { DomainName: 'admin.dev.my-family-pal.com', SubDomainSettings: [{ BranchName: 'main', Prefix: '' }] });
    expect(new URL(backoffice.origin).hostname).toBe('admin.dev.my-family-pal.com');
    expect(backoffice.callbacks).toContain(`${backoffice.origin}/auth/callback`);
    expect(backoffice.logouts).toContain(`${backoffice.origin}/`);
  });

  it('sends /api and the MCP to the management API, and every route of the app to its page', () => {
    expect(rules.map((r) => r.Source)[0]).toBe('/api/<*>');
    expect(JSON.stringify(rules[0]!.Target)).toContain('execute-api');
    expect(rules.slice(1, 3).map((r) => r.Source)).toEqual(['/mcp', '/.well-known/oauth-protected-resource/mcp']);
    expect(rules).toHaveLength(4);
    const route = new RegExp(rules[3]!.Source.slice(2, -2));
    expect(['/', '/families', '/auth/sign-in'].every((path) => route.test(path))).toBe(true);
    // A chunk that is gone answers 404, not the page.
    expect(['/assets/index-abc.js', '/config.json'].some((path) => route.test(path))).toBe(false);
  });

  it("talks only to itself and to the operators' pool, and stays out of the search engines", () => {
    expect(headers).toContain('https://mfp-dev-backoffice.auth.us-east-1.amazoncognito.com');
    expect(headers).not.toContain('https://mfp-dev-auth.');
    // The files of the catalog batches go straight to their bucket.
    expect(headers).toMatch(/connect-src [^;]* https:\/\/\{\w*catalogfilesbucket\w*\}\.s3\.us-east-1\.amazonaws\.com;/i);
    expect(headers).toContain("frame-ancestors 'none'");
    expect(headers).toContain('X-Robots-Tag');
  });

  it('reads the ids of the pool client and of the API at deploy, with no export of the other stacks', () => {
    const names = Object.values(template.toJSON()['Parameters'] as Record<string, { Default?: string }>).map((p) => p.Default);
    expect(names).toEqual(expect.arrayContaining(['/mfp/dev/backoffice/api-id', '/mfp/dev/backoffice/web-client-id', '/mfp/dev/backoffice/catalog-files-bucket']));
    expect(JSON.stringify(template.toJSON())).not.toContain('Fn::ImportValue');
  });

  it('publishes the files again at each version', () => {
    const publish = Object.values(template.findResources('Custom::AWS')).map((r) => JSON.stringify(r['Properties']));
    expect(publish).toHaveLength(1);
    expect(publish[0]).toContain('startDeployment');
    expect(publish[0]).toContain('main-v1');
  });

  it('in prod writes the records of admin in the apex zone of mfp-shared, with the writer role', () => {
    const writerRoleArn = 'arn:aws:iam::222222222222:role/mfp-dns-prod-writer';
    const apex = Template.fromStack(
      new BackofficeWebStack(new App(), 'web', { ...prod, account: config.account }, prod.backoffice!, {
        env: { account: config.account, region: config.region },
        domain: 'admin.my-family-pal.com',
        apexZone: { name: 'my-family-pal.com', writerRoleArn },
        version: 'v1',
      }),
    );
    // Amplify cannot write in a zone of another account: this resource would wait for its certificate forever.
    apex.resourceCountIs('AWS::Amplify::Domain', 0);
    apex.hasResourceProperties('Custom::AmplifyApexDomain', { DomainName: 'admin.my-family-pal.com', ZoneName: 'my-family-pal.com', Prefixes: [''], WriterRoleArn: writerRoleArn });
    expect(recordSets({ subDomains: [{ dnsRecord: ' CNAME d111.cloudfront.net' }] }, 'admin.my-family-pal.com')).toMatchObject([{ Name: 'admin.my-family-pal.com', Type: 'A' }]);
  });
});
