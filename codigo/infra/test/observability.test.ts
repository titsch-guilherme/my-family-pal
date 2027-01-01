// Observability of an environment (ADR-0010, ADR-0011, ADR-0012, ADR-0014): the rules that must hold whatever the
// environment is. Env configs get a placeholder account (no real id enters the test run).
import { App, Aspects, Duration, RemovalPolicy, Stack } from 'aws-cdk-lib';
import { Annotations, Match, Template } from 'aws-cdk-lib/assertions';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import { describe, expect, it } from 'vitest';
import { ObservabilityGuard } from '../aspects/observability-guard.ts';
import { validate, type EnvConfig } from '../envs/_schema.ts';
import { dev } from '../envs/dev.ts';
import { prod } from '../envs/prod.ts';
import { MonitoringStack } from '../lib/monitoring-stack.ts';
import { ObservabilityStack } from '../lib/observability-stack.ts';

const ACCOUNT = '123456789012';
const configs: Record<'dev' | 'prod', EnvConfig> = {
  dev: { ...dev, account: ACCOUNT, auth: { ...dev.auth, googleClientId: dev.auth.googleClientId || 'client' } },
  prod: { ...prod, account: ACCOUNT, auth: { ...prod.auth, googleClientId: prod.auth.googleClientId || 'client' } },
};
const env = { account: ACCOUNT, region: 'us-east-1' };
const observability = (name: 'dev' | 'prod') => {
  const app = new App();
  const stack = new ObservabilityStack(app, `mfp-${name}-observability`, configs[name], { env });
  return { app, stack, template: Template.fromStack(stack) };
};

describe('environment config', () => {
  it('samples 100% of traces in dev and 1 req/s + 10% in prod (ADR-0014 §3)', () => {
    expect(configs.dev.observability.traceSampling).toEqual({ reservoirPerSecond: 1, fixedRate: 1 });
    expect(configs.prod.observability.traceSampling).toEqual({ reservoirPerSecond: 1, fixedRate: 0.1 });
  });

  it('refuses prod without the log data protection policy and sampling rates outside 0-1', () => {
    expect(() => validate({ ...configs.prod, observability: { ...configs.prod.observability, dataProtection: false } })).toThrow(/data protection/);
    expect(() => validate({ ...configs.dev, observability: { ...configs.dev.observability, rumSessionSampleRate: 2 } })).toThrow(/between 0 and 1/);
  });

  it('refuses prod without the alarm e-mail, so the critical alarms reach someone (TRV-018)', () => {
    expect(() => validate({ ...configs.prod, observability: { ...configs.prod.observability, alarmEmail: '' } })).toThrow(/alarm e-mail/);
  });

  it('keeps one alarm per DLQ in prod only (ADR-0073)', () => {
    expect(configs.prod.observability.dlqAlarms).toBe(true);
    expect(configs.dev.observability.dlqAlarms).toBe(false);
    expect(() => validate({ ...configs.prod, observability: { ...configs.prod.observability, dlqAlarms: false } })).toThrow(/DLQ/);
  });
});

describe('observability stack', () => {
  it('creates the alarm topic and the X-Ray sampling rule of the environment', () => {
    const { template } = observability('prod');
    template.hasResourceProperties('AWS::SNS::Topic', { TopicName: 'mfp-prod-alarms' });
    template.hasResourceProperties('AWS::XRay::SamplingRule', {
      SamplingRule: Match.objectLike({ RuleName: 'mfp-prod-default', ReservoirSize: 1, FixedRate: 0.1, ServiceName: '*' }),
    });
  });

  it('sends the alarms by e-mail in prod, and in dev to nobody (DIV-2453)', () => {
    observability('prod').template.hasResourceProperties('AWS::SNS::Subscription', { Protocol: 'email' });
    observability('dev').template.resourceCountIs('AWS::SNS::Subscription', 0);
  });

  it('lets CloudWatch publish to the alarm topic, whose TLS policy replaces the default one', () => {
    for (const name of ['dev', 'prod'] as const) {
      observability(name).template.hasResourceProperties('AWS::SNS::TopicPolicy', {
        PolicyDocument: {
          Statement: Match.arrayWith([
            Match.objectLike({
              Effect: 'Allow',
              Action: 'sns:Publish',
              Principal: { Service: 'cloudwatch.amazonaws.com' },
              Condition: { StringEquals: { 'aws:SourceAccount': ACCOUNT } },
            }),
          ]),
        },
      });
    }
  });

  it('has the data protection policy only where the config asks for it (prod)', () => {
    observability('prod').template.hasResourceProperties('AWS::Logs::AccountPolicy', {
      PolicyType: 'DATA_PROTECTION_POLICY',
      Scope: 'ALL',
      PolicyDocument: Match.stringLikeRegexp('data-identifier/EmailAddress'),
    });
    observability('dev').template.resourceCountIs('AWS::Logs::AccountPolicy', 0);
  });

  it('records RUM without cookies, without X-Ray and without a CloudWatch Logs copy, with public PutRumEvents only', () => {
    const { template } = observability('dev');
    template.resourceCountIs('AWS::RUM::AppMonitor', 2);
    template.hasResourceProperties('AWS::RUM::AppMonitor', {
      Name: 'mfp-dev-web-app',
      Domain: Match.absent(),
      DomainList: ['dev.my-family-pal.com'],
      CwLogEnabled: false,
      AppMonitorConfiguration: Match.objectLike({ AllowCookies: false, EnableXRay: false, SessionSampleRate: 1, Telemetries: ['errors', 'performance', 'http'] }),
      ResourcePolicy: { PolicyDocument: Match.anyValue() },
    });
    const policies = JSON.stringify(template.findResources('AWS::RUM::AppMonitor'));
    expect(policies).toContain('\\"Action\\":\\"rum:PutRumEvents\\"');
    expect(policies).not.toMatch(/rum:\*/);
    template.hasResourceProperties('AWS::SSM::Parameter', { Name: '/mfp/dev/observability/rum/web-app/id' });
  });

  it('alarms on the log volume of the account with a fixed hourly ceiling, one alarm metric (ADR-0073)', () => {
    observability('dev').template.hasResourceProperties('AWS::CloudWatch::Alarm', {
      AlarmName: 'mfp-dev-medium-logs-incoming-bytes',
      ComparisonOperator: 'GreaterThanThreshold',
      Threshold: 100 * 1024 * 1024,
      MetricName: 'IncomingBytes',
    });
  });

  it('alarms on Lambda errors and throttles and EventBridge failures of the whole account, with no dimensions (ADR-0073)', () => {
    const { template } = observability('dev');
    for (const [name, metric] of [
      ['mfp-dev-high-lambda-errors', 'Errors'],
      ['mfp-dev-high-lambda-throttles', 'Throttles'],
      ['mfp-dev-high-events-failed', 'FailedInvocations'],
    ]) {
      template.hasResourceProperties('AWS::CloudWatch::Alarm', { AlarmName: name, MetricName: metric, Dimensions: Match.absent() });
    }
    // Any error in prod; dev tolerates the odd failure of an E2E journey or a deploy.
    template.hasResourceProperties('AWS::CloudWatch::Alarm', { AlarmName: 'mfp-dev-high-lambda-errors', Threshold: 2 });
    observability('prod').template.hasResourceProperties('AWS::CloudWatch::Alarm', { AlarmName: 'mfp-prod-high-lambda-errors', Threshold: 0 });
  });

  it('where a DLQ has no alarm, one alarm counts the messages every consumer gives back to its queue (ADR-0073, item 6)', () => {
    observability('dev').template.hasResourceProperties('AWS::CloudWatch::Alarm', {
      AlarmName: 'mfp-dev-high-consumer-failures',
      Namespace: 'MyFamilyPal',
      MetricName: 'EventFailed',
      Dimensions: [{ Name: 'env', Value: 'dev' }, { Name: 'service', Value: 'all' }],
      Period: 3600,
      Threshold: 4,
    });
    observability('prod').template.resourcePropertiesCountIs('AWS::CloudWatch::Alarm', { MetricName: 'EventFailed' }, 0);
  });

  it('stays within a small alarm budget: no alarm with metric math or anomaly bands in the environment stacks (ADR-0073)', () => {
    const alarms = Object.values(observability('prod').template.findResources('AWS::CloudWatch::Alarm'));
    expect(alarms).toHaveLength(4);
    for (const a of alarms) expect((a as { Properties: Record<string, unknown> }).Properties.Metrics).toBeUndefined();
  });
});

describe('monitoring stack', () => {
  it('alarms on API 5xx and latency and on the Cognito triggers, and builds the two dashboards', () => {
    const app = new App();
    const stack = new ObservabilityStack(app, 'mfp-dev-observability', configs.dev, { env });
    const monitoring = new MonitoringStack(app, 'mfp-dev-monitoring', configs.dev, { env, alarms: stack.alarms });
    const template = Template.fromStack(monitoring);
    template.hasResourceProperties('AWS::CloudWatch::Alarm', { AlarmName: 'mfp-dev-critical-api-5xx', Threshold: 5 });
    template.hasResourceProperties('AWS::CloudWatch::Alarm', { AlarmName: 'mfp-dev-medium-api-latency-p95' });
    // The Cognito triggers are covered by the account-wide Lambda alarms (ADR-0073): only the two API alarms here.
    template.resourceCountIs('AWS::CloudWatch::Alarm', 2);
    // Every CQRS service on the dashboards, not only identity (TRV-018).
    const dashboards = JSON.stringify(template.findResources('AWS::CloudWatch::Dashboard'));
    for (const service of ['servico-identidade-familia', 'servico-saude', 'servico-alimentacao', 'servico-tarefas-e-calendario', 'servico-notificacoes', 'servico-lista-de-espera']) expect(dashboards).toContain(`MyFamilyPal/${service}`);
    // CloudWatch refuses a dashboard whose widgets have a fractional place or width, and only at deploy time.
    const places = [...dashboards.matchAll(/\\"(?:x|y|width|height)\\":([\d.]+)/g)].map((m) => Number(m[1]));
    expect(places.length).toBeGreaterThan(0);
    expect(places.filter((n) => !Number.isInteger(n))).toEqual([]);
    template.hasResourceProperties('AWS::CloudWatch::Dashboard', { DashboardName: 'mfp-dev-visao-geral' });
    template.hasResourceProperties('AWS::CloudWatch::Dashboard', { DashboardName: 'mfp-dev-mensageria-e-dados' });
  });

  it('searches each EMF metric with its exact dimension set (a SEARCH schema misses metrics with extra dimensions)', () => {
    const app = new App();
    const stack = new ObservabilityStack(app, 'mfp-dev-observability', configs.dev, { env });
    const monitoring = new MonitoringStack(app, 'mfp-dev-monitoring', configs.dev, { env, alarms: stack.alarms });
    const body = JSON.stringify(Template.fromStack(monitoring).findResources('AWS::CloudWatch::Dashboard'));
    expect(body).toMatch(/\{MyFamilyPal\/servico-identidade-familia,service,env,operation\} MetricName=\\+"CommandAccepted/);
    expect(body).toMatch(/\{MyFamilyPal\/servico-identidade-familia,service,env,operation,reason\} MetricName=\\+"CommandRejected/);
  });
});

describe('observability guard (padroes-obrigatorios §3)', () => {
  const guarded = (build: (stack: Stack) => void) => {
    const app = new App();
    const stack = new Stack(app, 'Guarded', { env });
    build(stack);
    Aspects.of(app).add(new ObservabilityGuard());
    app.synth();
    return Annotations.fromStack(stack);
  };
  const fn = (stack: Stack, props: Partial<lambda.FunctionProps>) =>
    new lambda.Function(stack, 'Fn', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline('exports.handler = async () => {}'),
      timeout: Duration.seconds(3),
      ...props,
    });

  it('fails a log group without retention', () => {
    const annotations = guarded((stack) => new logs.LogGroup(stack, 'Logs', { retention: logs.RetentionDays.INFINITE, removalPolicy: RemovalPolicy.DESTROY }));
    annotations.hasError('*', Match.stringLikeRegexp('Log group without retention'));
  });

  it('fails a function without Active Tracing or without its own log group', () => {
    const annotations = guarded((stack) => fn(stack, {}));
    annotations.hasError('*', Match.stringLikeRegexp('Active Tracing'));
    annotations.hasError('*', Match.stringLikeRegexp('own log group'));
  });

  it('accepts a function with tracing and a log group with retention', () => {
    const annotations = guarded((stack) =>
      fn(stack, {
        tracing: lambda.Tracing.ACTIVE,
        logGroup: new logs.LogGroup(stack, 'FnLogs', { retention: logs.RetentionDays.TWO_WEEKS, removalPolicy: RemovalPolicy.DESTROY }),
      }),
    );
    annotations.hasNoError('*', Match.anyValue());
  });
});
