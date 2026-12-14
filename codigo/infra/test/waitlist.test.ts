// servico-lista-de-espera (ADR-0037) and prod's apex on Amplify: public routes, SES with DKIM in the right zone, the
// reactions, and the records prod writes in the apex zone of mfp-shared.
import { App, Aspects, Stack } from 'aws-cdk-lib';
import { Annotations, Match, Template } from 'aws-cdk-lib/assertions';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as events from 'aws-cdk-lib/aws-events';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as sns from 'aws-cdk-lib/aws-sns';
import { describe, expect, it } from 'vitest';
import { ObservabilityGuard } from '../aspects/observability-guard.ts';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { ApiStack } from '../lib/api-stack.ts';
import { recordSets } from '../lib/functions/amplify-apex-domain/records.mjs';
import { ListaDeEsperaDataStack } from '../lib/services/lista-de-espera-data-stack.ts';
import { ListaDeEsperaStack } from '../lib/services/lista-de-espera-stack.ts';

const ACCOUNT = '123456789012';
const env = { account: ACCOUNT, region: 'us-east-1' };
const configs: Record<'dev' | 'prod', EnvConfig> = {
  dev: { ...dev, account: ACCOUNT },
  prod: { ...prod, account: ACCOUNT, apexZone: { name: 'my-family-pal.com', writerRoleArn: 'arn:aws:iam::210987654321:role/mfp-dns-prod-writer' } },
};

const build = (name: 'dev' | 'prod') => {
  const config = configs[name];
  const app = new App();
  const base = new Stack(app, 'base', { env });
  const key = new kms.Key(base, 'Key');
  const bus = new events.EventBus(base, 'Bus');
  const topic = new sns.Topic(base, 'Alarms');
  const pool = new cognito.UserPool(base, 'Pool');
  const zone = name === 'dev' ? new route53.PublicHostedZone(base, 'Zone', { zoneName: 'dev.my-family-pal.com' }) : undefined;
  const api = new ApiStack(app, 'api', config, { env, userPool: pool, clients: [pool.addClient('web')] });
  const data = new ListaDeEsperaDataStack(app, 'data', config, key, { env });
  const stack = new ListaDeEsperaStack(app, 'svc', config, {
    env,
    key,
    writeTable: data.writeTable,
    bus,
    api: api.api,
    version: 'test',
    alarms: { topic, prefix: `mfp-${name}`, dlqAlarms: config.observability.dlqAlarms },
    ...(zone ? { zone } : {}),
  });
  Aspects.of(app).add(new ObservabilityGuard());
  return { app, stack, template: Template.fromStack(stack), apiTemplate: Template.fromStack(api), dataTemplate: Template.fromStack(data) };
};

describe('servico-lista-de-espera (ADR-0037)', () => {
  it('public routes without the JWT authorizer, throttled per route', () => {
    const { apiTemplate } = build('dev');
    for (const key of ['POST /api/waitlist/v1/commands/{name}', 'POST /api/waitlist/v1/unsubscribe']) {
      apiTemplate.hasResourceProperties('AWS::ApiGatewayV2::Route', { RouteKey: key, AuthorizationType: 'NONE' });
    }
    apiTemplate.hasResourceProperties('AWS::ApiGatewayV2::Stage', {
      RouteSettings: { 'POST /api/waitlist/v1/commands/{name}': { ThrottlingBurstLimit: 20, ThrottlingRateLimit: 10 } },
    });
  });

  it('write table with TTL and stream, encrypted with the environment key; HMAC secret apart', () => {
    const { dataTemplate } = build('prod');
    dataTemplate.hasResourceProperties('AWS::DynamoDB::GlobalTable', {
      TableName: 'mfp-prod-lista-de-espera-write',
      TimeToLiveSpecification: { AttributeName: 'expiresAt', Enabled: true },
      StreamSpecification: { StreamViewType: 'NEW_IMAGE' },
    });
    dataTemplate.hasResourceProperties('AWS::SecretsManager::Secret', { Name: 'mfp/prod/waitlist/hmac-secret' });
  });

  it('SES: configuration set with bounces and complaints to SNS -> SQS, and the mailer only sends with it', () => {
    const { template } = build('dev');
    template.hasResourceProperties('AWS::SES::EmailIdentity', { EmailIdentity: 'dev.my-family-pal.com' });
    template.hasResourceProperties('AWS::SES::ConfigurationSetEventDestination', {
      EventDestination: { MatchingEventTypes: Match.arrayWith(['bounce', 'complaint']), SnsDestination: Match.anyValue() },
    });
    template.hasResourceProperties('AWS::SNS::Subscription', { Protocol: 'sqs' });
    template.hasResourceProperties('AWS::Events::Rule', {
      EventPattern: { source: ['mfp/servico-lista-de-espera'], 'detail-type': [{ prefix: 'mfp.waitlist.WaitlistSignupRequested.' }] },
    });
    template.hasResourceProperties('AWS::Lambda::Function', {
      FunctionName: 'mfp-dev-lista-de-espera-mailer',
      Environment: { Variables: Match.objectLike({ MAILER: 'ses', SITE_ORIGIN: 'https://dev.my-family-pal.com', MAIL_FROM: Match.stringLikeRegexp('no-reply@dev.my-family-pal.com') }) },
    });
    // dev: DKIM records in its own zone, none through the apex writer role.
    template.resourceCountIs('AWS::Route53::RecordSet', 3);
    template.resourceCountIs('Custom::AWS', 0);
  });

  it('prod: the three DKIM CNAMEs go in the apex zone through mfp-dns-prod-writer', () => {
    const { template } = build('prod');
    template.hasResourceProperties('AWS::SES::EmailIdentity', { EmailIdentity: 'my-family-pal.com' });
    template.resourceCountIs('AWS::Route53::RecordSet', 0);
    template.resourceCountIs('Custom::AWS', 4);
    const json = JSON.stringify(template.toJSON());
    expect(json).toContain('arn:aws:iam::210987654321:role/mfp-dns-prod-writer');
    expect(json).toContain('changeResourceRecordSets');
  });

  it('no secret value in the Lambda configuration: only the names, read at cold start through Secrets Manager', () => {
    const { template } = build('prod');
    const functions = Object.values(template.findResources('AWS::Lambda::Function')) as Array<{ Properties: { Environment?: { Variables?: Record<string, unknown> } } }>;
    for (const fn of functions) {
      const variables = JSON.stringify(fn.Properties.Environment?.Variables ?? {});
      expect(variables).not.toContain('resolve:secretsmanager');
      expect(variables).not.toMatch(/"(WAITLIST|PSEUDONYM)_SECRET"/);
    }
    template.hasResourceProperties('AWS::Lambda::Function', {
      FunctionName: 'mfp-prod-lista-de-espera-command',
      Environment: { Variables: Match.objectLike({ WAITLIST_SECRET_ID: 'mfp/prod/waitlist/hmac-secret', PSEUDONYM_SECRET_ID: 'mfp/prod/observability/pseudonym-secret' }) },
    });
    const policies = JSON.stringify(template.findResources('AWS::IAM::Policy'));
    expect(policies).toContain('secretsmanager:GetSecretValue');
    expect(policies).toContain('kms:ViaService');
  });

  it('every function traces and has its own log group (ObservabilityGuard)', () => {
    const { stack } = build('prod');
    expect(Annotations.fromStack(stack).findError('*', Match.anyValue())).toEqual([]);
  });
});

describe('prod apex on Amplify (amplify-apex-domain)', () => {
  it('turns the association into the validation CNAME, an alias A for the apex and a CNAME for www', () => {
    const sets = recordSets(
      {
        certificate: { certificateVerificationDNSRecord: '_abc.my-family-pal.com. CNAME _xyz.acm-validations.aws.' },
        subDomains: [{ dnsRecord: ' CNAME d111.cloudfront.net' }, { dnsRecord: 'www CNAME d111.cloudfront.net' }],
      },
      'my-family-pal.com',
    );
    expect(sets).toEqual([
      { Name: '_abc.my-family-pal.com', Type: 'CNAME', TTL: 300, ResourceRecords: [{ Value: '_xyz.acm-validations.aws' }] },
      { Name: 'my-family-pal.com', Type: 'A', AliasTarget: { DNSName: 'd111.cloudfront.net', HostedZoneId: 'Z2FDTNDATAQYW2', EvaluateTargetHealth: false } },
      { Name: 'www.my-family-pal.com', Type: 'CNAME', TTL: 300, ResourceRecords: [{ Value: 'd111.cloudfront.net' }] },
    ]);
    expect(recordSets({ subDomains: [{ prefix: '' }] }, 'my-family-pal.com')).toEqual([]);
  });
});
