// Stacks of the CQRS services in an environment app: the rules that must hold for the health service (tables with
// the customer managed key, routes behind the authorizer, projector subscriptions with a DLQ, outbox relay, log
// retention, least privilege) and the check that every service with a Lambda entry point has its stacks (code review
// of PR 68, B2). Needs the service bundles (`pnpm --filter "./servicos/servicos-cqrs/*/*-side" run build`), as the
// environment synth does.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, Stack } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { describe, expect, it } from 'vitest';
import type { EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { DataStack } from '../lib/data-stack.ts';
import { MessagingStack } from '../lib/messaging-stack.ts';
import { ObservabilityStack } from '../lib/observability-stack.ts';
import { NotificacoesDataStack } from '../lib/services/notificacoes-data-stack.ts';
import { NotificacoesStack } from '../lib/services/notificacoes-stack.ts';
import { SaudeDataStack } from '../lib/services/saude-data-stack.ts';
import { SaudeStack } from '../lib/services/saude-stack.ts';
import { TarefasECalendarioDataStack } from '../lib/services/tarefas-e-calendario-data-stack.ts';
import { TarefasECalendarioStack } from '../lib/services/tarefas-e-calendario-stack.ts';

const ACCOUNT = '111111111111';
const synth = (base: EnvConfig) => {
  const config: EnvConfig = { ...base, account: ACCOUNT };
  const env = { account: ACCOUNT, region: config.region };
  const app = new App();
  const data = new DataStack(app, 'data', config, { env });
  const messaging = new MessagingStack(app, 'messaging', config, { env });
  const observability = new ObservabilityStack(app, 'observability', config, { env });
  const apiStack = new Stack(app, 'api', { env });
  const api = new apigw.HttpApi(apiStack, 'Api');
  const authorizer = new HttpJwtAuthorizer('Cognito', 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_test', {
    jwtAudience: ['client'],
  });
  const svcData = new SaudeDataStack(app, 'svc-saude-data', config, data.key, { env });
  const svc = new SaudeStack(app, 'svc-saude', config, {
    env,
    key: data.key,
    writeTable: svcData.writeTable,
    readTable: svcData.readTable,
    bus: messaging.bus,
    api,
    authorizer,
    version: 'test',
    alarms: observability.alarms,
  });
  const plannerData = new TarefasECalendarioDataStack(app, 'svc-planner-data', config, data.key, { env });
  const notificationsData = new NotificacoesDataStack(app, 'svc-notifications-data', config, data.key, { env });
  const others = (id: string) => ({
    env,
    key: data.key,
    bus: messaging.bus,
    api: new apigw.HttpApi(new Stack(app, `${id}-api`, { env }), 'Api'),
    authorizer: new HttpJwtAuthorizer('Cognito', 'https://cognito-idp.us-east-1.amazonaws.com/us-east-1_test', { jwtAudience: ['client'] }),
    version: 'test',
    alarms: observability.alarms,
  });
  const notifications = new NotificacoesStack(app, 'svc-notifications', config, {
    ...others('notifications'),
    writeTable: notificationsData.writeTable,
    reminderKey: notificationsData.reminderKey,
  });
  const planner = new TarefasECalendarioStack(app, 'svc-planner', config, {
    ...others('planner'),
    writeTable: plannerData.writeTable,
    readTable: plannerData.readTable,
    calendarKey: plannerData.calendarKey,
    reminderKey: notificationsData.reminderKey,
  });
  return { planner: Template.fromStack(planner), notifications: Template.fromStack(notifications), data: Template.fromStack(svcData), svc: Template.fromStack(svc), api: Template.fromStack(apiStack), stacks: { data, svcData } };
};

describe('Google calendars in svc-tarefas-e-calendario (ADR-0088)', () => {
  const variables = (config: EnvConfig) =>
    Object.values(synth(config).planner.findResources('AWS::Lambda::Function'))
      .map(({ Properties: p }) => [String(p.FunctionName).replace('mfp-dev-tarefas-e-calendario-', ''), p.Environment?.Variables ?? {}] as const)
      .filter(([, vars]) => 'GOOGLE_CALENDAR_CLIENT_ID' in vars);

  it('only the two functions that talk to Google get the client, and the secret goes by name', () => {
    const functions = variables({ ...dev, googleCalendar: { clientId: 'client', clientSecretName: 'mfp/dev/planner/google-calendar-client-secret' } });
    expect(functions.map(([name]) => name).sort()).toEqual(['calendarsync', 'command']);
    for (const [, vars] of functions) expect(vars).toMatchObject({ GOOGLE_CALENDAR_CLIENT_SECRET_ID: 'mfp/dev/planner/google-calendar-client-secret', GOOGLE_CALENDAR_RETURN_URL: 'https://dev.my-family-pal.com/app/calendar/callback' });
  });
  it('an environment without the client has none of it', () => {
    expect(variables({ ...dev, googleCalendar: undefined } as unknown as EnvConfig)).toEqual([]);
  });
});

describe('push in svc-notificacoes (ADR-0089)', () => {
  const push = { projectId: 'firebase', projectNumber: '123', pool: 'aws', provider: 'mfp-dev', serviceAccount: 'push@firebase.iam.gserviceaccount.com' };
  const withFcm = (config: EnvConfig) =>
    Object.values(synth(config).notifications.findResources('AWS::Lambda::Function'))
      .map(({ Properties: p }) => [String(p.FunctionName).replace('mfp-dev-notificacoes-', ''), p.Environment?.Variables ?? {}] as const)
      .filter(([, vars]) => 'FCM_PROJECT_ID' in vars);

  it('only the delivery reaches FCM, with the role of the function and no key', () => {
    const functions = withFcm({ ...dev, push });
    expect(functions.map(([name]) => name)).toEqual(['delivery']);
    const credentials = JSON.parse(functions[0]![1].FCM_CREDENTIALS) as Record<string, unknown>;
    expect(credentials).toMatchObject({ type: 'external_account', audience: '//iam.googleapis.com/projects/123/locations/global/workloadIdentityPools/aws/providers/mfp-dev' });
    expect(credentials).not.toHaveProperty('private_key');
  });
  it('an environment without the federation sends nothing', () => {
    expect(withFcm({ ...dev, push: undefined } as unknown as EnvConfig)).toEqual([]);
  });
});

describe('mfp-<env>-svc-saude-data', () => {
  const { data: t, stacks } = synth(dev);
  it('encrypts both tables with the environment customer managed key', () => {
    const keyRef = { 'Fn::ImportValue': Match.stringLikeRegexp('EnvKey') };
    for (const name of ['mfp-dev-saude-write', 'mfp-dev-saude-read']) {
      t.hasResourceProperties('AWS::DynamoDB::GlobalTable', {
        TableName: name,
        SSESpecification: { SSEEnabled: true, SSEType: 'KMS' },
        Replicas: [Match.objectLike({ SSESpecification: { KMSMasterKeyId: keyRef } })],
      });
    }
    expect(stacks.svcData.dependencies).toContain(stacks.data);
  });
  it('gives the write table the outbox stream and the TTL', () => {
    t.hasResourceProperties('AWS::DynamoDB::GlobalTable', {
      TableName: 'mfp-dev-saude-write',
      StreamSpecification: { StreamViewType: 'NEW_IMAGE' },
      TimeToLiveSpecification: { AttributeName: 'expiresAt', Enabled: true },
    });
  });
  it('retains and protects the tables in prod, with point-in-time recovery', () => {
    const p = synth(prod).data;
    const tables = p.findResources('AWS::DynamoDB::GlobalTable');
    expect(Object.keys(tables)).toHaveLength(2);
    for (const table of Object.values(tables)) {
      expect(table).toMatchObject({
        DeletionPolicy: 'Retain',
        Properties: {
          Replicas: [expect.objectContaining({ DeletionProtectionEnabled: true, PointInTimeRecoverySpecification: { PointInTimeRecoveryEnabled: true } })],
        },
      });
    }
  });
});

describe('mfp-<env>-svc-saude', () => {
  const { svc: t, api } = synth(dev);
  const functionNamed = (name: string) => {
    const found = Object.entries(t.findResources('AWS::Lambda::Function', { Properties: { FunctionName: name } }));
    expect(found).toHaveLength(1);
    return found[0] as [string, { Properties: { Environment?: { Variables: Record<string, unknown> }; Role: { 'Fn::GetAtt': [string, string] } } }];
  };

  it('creates the command, query, projector, data erasure and outbox enricher functions on Node 26 arm64', () => {
    t.resourceCountIs('AWS::Lambda::Function', 5);
    for (const name of ['command', 'query', 'projector', 'dataerasure', 'outbox-enricher']) {
      t.hasResourceProperties('AWS::Lambda::Function', { FunctionName: `mfp-dev-saude-${name}`, Runtime: 'nodejs26.x', Architectures: ['arm64'] });
    }
    const command = functionNamed('mfp-dev-saude-command')[1].Properties.Environment?.Variables ?? {};
    expect(command).toMatchObject({ SERVICE_ENV: 'dev', STORE: 'dynamodb', SERVICE_VERSION: 'test' });
    expect(Object.keys(command)).toEqual(expect.arrayContaining(['TABLE_NAME', 'READ_TABLE_NAME', 'PSEUDONYM_SECRET_ID']));
    const query = functionNamed('mfp-dev-saude-query')[1].Properties.Environment?.Variables ?? {};
    expect(Object.keys(query)).toEqual(expect.arrayContaining(['TABLE_NAME', 'WRITE_TABLE_NAME', 'PSEUDONYM_SECRET_ID']));
  });

  it('passes only the name of the pseudonymization secret and lets each service function read it (TRV-009, TRV-010)', () => {
    for (const name of ['command', 'query', 'projector']) {
      const [, fn] = functionNamed(`mfp-dev-saude-${name}`);
      const variables = fn.Properties.Environment?.Variables ?? {};
      expect(variables).toMatchObject({ PSEUDONYM_SECRET_ID: 'mfp/dev/observability/pseudonym-secret' });
      expect(variables).not.toHaveProperty('PSEUDONYM_SECRET');
      const roleId = fn.Properties.Role['Fn::GetAtt'][0];
      const statements = Object.values(t.findResources('AWS::IAM::Policy'))
        .filter((p) => JSON.stringify(p.Properties.Roles).includes(roleId))
        .flatMap((p) => p.Properties.PolicyDocument.Statement as Array<{ Action: unknown; Condition?: unknown }>);
      expect(statements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ Action: expect.arrayContaining(['secretsmanager:GetSecretValue']) }),
          expect.objectContaining({ Action: 'kms:Decrypt', Condition: { StringEquals: { 'kms:ViaService': 'secretsmanager.us-east-1.amazonaws.com' } } }),
        ]),
      );
    }
  });

  it('traces every function with X-Ray (ADR-0014)', () => {
    t.allResourcesProperties('AWS::Lambda::Function', { TracingConfig: { Mode: 'Active' } });
  });

  it('carries only the DLQ alarms of a CQRS service, in prod (ADR-0011, ADR-0073)', () => {
    const names = (template: Template) =>
      Object.values(template.findResources('AWS::CloudWatch::Alarm')).map((a) => (a.Properties as { AlarmName: unknown }).AlarmName);
    expect(names(t)).toEqual([]);
    expect(names(synth(prod).svc).sort()).toEqual(['mfp-prod-critical-dlq-saude-data-erasure', 'mfp-prod-critical-dlq-saude-outbox', 'mfp-prod-critical-dlq-saude-projector']);
  });

  it('keeps every function log group with the environment retention', () => {
    t.resourceCountIs('AWS::Logs::LogGroup', 5);
    t.allResourcesProperties('AWS::Logs::LogGroup', { RetentionInDays: 14, LogGroupName: Match.stringLikeRegexp('^/aws/lambda/mfp-dev-saude-') });
    synth(prod).svc.allResourcesProperties('AWS::Logs::LogGroup', { RetentionInDays: 30 });
  });

  it('keeps the log groups when a prod stack is deleted or replaced, and drops them in dev (TRV-008)', () => {
    for (const group of Object.values(synth(prod).svc.findResources('AWS::Logs::LogGroup'))) expect(group).toMatchObject({ DeletionPolicy: 'Retain' });
    for (const group of Object.values(t.findResources('AWS::Logs::LogGroup'))) expect(group).toMatchObject({ DeletionPolicy: 'Delete' });
  });

  it('refuses access without TLS to the projector queue and its DLQ (TRV-016)', () => {
    const policies = Object.values(t.findResources('AWS::SQS::QueuePolicy')).map((p) => JSON.stringify(p.Properties));
    for (const queue of ['ProjectorQueue', 'ProjectorDlq']) {
      expect(policies.some((p) => p.includes(queue) && p.includes('"aws:SecureTransport":"false"'))).toBe(true);
    }
  });

  it('routes /api/health commands and queries through the JWT authorizer only', () => {
    const routes = Object.values(api.findResources('AWS::ApiGatewayV2::Route')).map((r) => r.Properties as { RouteKey: string; AuthorizationType: string });
    expect(routes.map((r) => r.RouteKey).sort()).toEqual(['GET /api/health/v1/queries/{name}', 'POST /api/health/v1/commands/{name}']);
    for (const route of routes) expect(route.AuthorizationType).toBe('JWT');
  });

  it('feeds the projector from one queue with a DLQ, subscribed to health and family events', () => {
    t.hasResourceProperties('AWS::SQS::Queue', {
      QueueName: 'mfp-dev-saude-projector',
      RedrivePolicy: { maxReceiveCount: 5, deadLetterTargetArn: Match.anyValue() },
    });
    t.hasResourceProperties('AWS::SQS::Queue', { QueueName: 'mfp-dev-saude-projector-dlq', MessageRetentionPeriod: 1_209_600 });
    t.hasResourceProperties('AWS::Lambda::EventSourceMapping', { FunctionResponseTypes: ['ReportBatchItemFailures'], BatchSize: 10 });
    const rules = Object.values(t.findResources('AWS::Events::Rule')).map((r) => r.Properties as { Name: string; EventPattern: unknown }).filter(({ Name }) => Name.includes('projector'));
    expect(rules).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ Name: 'mfp-dev-saude-projector', EventPattern: { source: ['mfp/servico-saude'], 'detail-type': [{ prefix: 'mfp.health.' }] } }),
        expect.objectContaining({
          Name: 'mfp-dev-saude-projector-family',
          EventPattern: { source: ['mfp/servico-identidade-familia'], 'detail-type': [{ prefix: 'mfp.family.' }, { prefix: 'direct.mfp.family.MemberJoined.' }] },
        }),
      ]),
    );
    expect(rules).toHaveLength(2);
  });

  it('relays only new outbox items of the write table to the bus, with a DLQ', () => {
    t.hasResourceProperties('AWS::Pipes::Pipe', {
      Name: 'mfp-dev-saude-outbox',
      SourceParameters: {
        DynamoDBStreamParameters: Match.objectLike({ StartingPosition: 'LATEST', DeadLetterConfig: { Arn: Match.anyValue() } }),
        FilterCriteria: { Filters: [{ Pattern: JSON.stringify({ eventName: ['INSERT'], dynamodb: { NewImage: { entity: { S: ['Event'] } } } }) }] },
      },
      TargetParameters: { EventBridgeEventBusParameters: { Source: 'mfp/servico-saude', DetailType: '$.type' } },
    });
  });

  it('lets only the command side write the write table', () => {
    const writeActions = ['dynamodb:PutItem', 'dynamodb:DeleteItem', 'dynamodb:UpdateItem', 'dynamodb:BatchWriteItem'];
    const policies = t.findResources('AWS::IAM::Policy');
    const roleOf = (name: string) => functionNamed(name)[1].Properties.Role['Fn::GetAtt'][0];
    const writes = (role: string, table: RegExp) =>
      Object.values(policies)
        .filter((p) => JSON.stringify(p.Properties.Roles).includes(role))
        .flatMap((p) => p.Properties.PolicyDocument.Statement as Array<{ Action: string | string[]; Resource: unknown }>)
        .some((s) => [s.Action].flat().some((a) => writeActions.includes(a)) && table.test(JSON.stringify(s.Resource)));
    expect(writes(roleOf('mfp-dev-saude-command'), /WriteTable/)).toBe(true);
    expect(writes(roleOf('mfp-dev-saude-command'), /ReadTable/)).toBe(false);
    expect(writes(roleOf('mfp-dev-saude-query'), /Table/)).toBe(false);
    expect(writes(roleOf('mfp-dev-saude-projector'), /WriteTable/)).toBe(false);
    expect(writes(roleOf('mfp-dev-saude-projector'), /ReadTable/)).toBe(true);
  });
});

describe('early copy of the events of the family (ADR-0094)', () => {
  it('stays out of the archive, which keeps each event once', () => {
    const app = new App();
    const messaging = Template.fromStack(new MessagingStack(app, 'messaging', { ...dev, account: ACCOUNT }, { env: { account: ACCOUNT, region: dev.region } }));
    messaging.hasResourceProperties('AWS::Events::Archive', {
      EventPattern: { source: [{ prefix: 'mfp/' }], 'detail-type': [{ 'anything-but': { prefix: 'direct.' } }] },
    });
  });
});

describe('environment app', () => {
  it('has the stacks of every CQRS service with a Lambda entry point (code review PR 68, B2)', () => {
    const root = join(import.meta.dirname, '..', '..', 'servicos', 'servicos-cqrs');
    const services = readdirSync(root).filter((d) => d.startsWith('servico-') && existsSync(join(root, d, 'command-side', 'src', 'main', 'lambda.ts')));
    expect(services).toContain('servico-saude');
    const app = readFileSync(join(import.meta.dirname, '..', 'bin', 'env.ts'), 'utf8');
    for (const service of services) {
      const name = service.replace(/^servico-/, '');
      expect(app, `${service} has no stacks in bin/env.ts`).toContain(`'svc-${name}-data'`);
      expect(app, `${service} has no stacks in bin/env.ts`).toContain(`'svc-${name}'`);
    }
  });
});
