// `mfp-<env>-observability`: what the environment's telemetry shares (ADR-0010, ADR-0011, ADR-0012, ADR-0014;
// 03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles):
// - alarm topic (in prod, e-mail from `MFP_ALARM_EMAIL_PROD`) and the log volume alarm;
// - X-Ray sampling rule (dev 100%; prod 1 req/s reserved + 10%), for the Lambdas with Active Tracing;
// - CloudWatch Logs data protection policy of the account (prod), the second barrier after redaction at the source;
// - CloudWatch RUM app monitors of the web apps (public PutRumEvents by resource policy, no Cognito, no cookies);
// It depends on nothing, so every stack can use its topic. The components create their own minimum alarms
// (lib/observability/alarms.ts) on it; API alarms and dashboards are in `mfp-<env>-monitoring` (needs the API).
import { CfnOutput, Duration, Stack, type StackProps } from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as rum from 'aws-cdk-lib/aws-rum';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as xray from 'aws-cdk-lib/aws-xray';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { accountAlarms, type AlarmTarget, allowAlarmsToPublish } from './observability/alarms.ts';

/** Web apps with a RUM app monitor (the web-admin-app gets its own when it is hosted). */
export const RUM_APPS = ['landing-page', 'web-app'] as const;
export type RumApp = (typeof RUM_APPS)[number];

/** SSM parameter with the app monitor id, read by the stacks deployed by hand (preview) without a cross-stack export. */
export const rumMonitorParameter = (env: string, app: RumApp): string => `/mfp/${env}/observability/rum/${app}/id`;

/** Managed identifiers of the data protection policy (ARN names, CloudWatch Logs managed data identifiers). */
const PROTECTED_DATA = [
  'EmailAddress',
  'PhoneNumber-US',
  'PhoneNumber-BR',
  'Ssn-US',
  'CpfCode-BR',
  'AwsSecretKey',
  'OpenSshPrivateKey',
  'PgpPrivateKey',
  'PkcsPrivateKey',
  'PuttyPrivateKey',
] as const;

export class ObservabilityStack extends Stack {
  readonly alarms: AlarmTarget;
  readonly rumMonitors: Readonly<Record<RumApp, rum.CfnAppMonitor>>;

  constructor(scope: Construct, id: string, config: EnvConfig, props: StackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}`;
    const obs = config.observability;

    // Alarm topic. dev: nobody subscribes, "alto" at most (alertas-e-slos §2); prod: e-mail, and AWS Chatbot later (no channel yet).
    const topic = new sns.Topic(this, 'Alarms', { topicName: `${prefix}-alarms`, displayName: `My Family Pal ${config.name} alarms`, enforceSSL: true });
    allowAlarmsToPublish(topic);
    if (obs.alarmEmail) topic.addSubscription(new subscriptions.EmailSubscription(obs.alarmEmail));
    this.alarms = { topic, prefix, dlqAlarms: obs.dlqAlarms };
    accountAlarms(this, this.alarms, obs.lambdaErrorsThreshold);

    // Log volume: `IncomingBytes` of the account above a fixed hourly ceiling (a logging loop costs money fast). A fixed
    // threshold is one alarm metric; the anomaly band it replaces cost three and alarmed on normal deploys (ADR-0073).
    new cloudwatch.CfnAlarm(this, 'LogVolume', {
      alarmName: `${prefix}-medium-logs-incoming-bytes`,
      alarmDescription: `[medium] CloudWatch Logs ingestion above ${obs.logVolumeAlarmMbPerHour} MB in an hour (logging loop?). Runbook: 07-devops/operacao.`,
      comparisonOperator: 'GreaterThanThreshold',
      evaluationPeriods: 1,
      threshold: obs.logVolumeAlarmMbPerHour * 1024 * 1024,
      treatMissingData: 'notBreaching',
      alarmActions: [topic.topicArn],
      namespace: 'AWS/Logs',
      metricName: 'IncomingBytes',
      period: 3600,
      statistic: 'Sum',
    });

    // X-Ray sampling (ADR-0014 §3). Errors are not guaranteed by head sampling: every error also logs its trace_id.
    new xray.CfnSamplingRule(this, 'Sampling', {
      samplingRule: {
        ruleName: `${prefix}-default`,
        priority: 9000,
        reservoirSize: obs.traceSampling.reservoirPerSecond,
        fixedRate: obs.traceSampling.fixedRate,
        serviceName: '*',
        serviceType: '*',
        host: '*',
        httpMethod: '*',
        urlPath: '*',
        resourceArn: '*',
        version: 1,
      },
    });

    // Data protection (ADR-0014 §1): audits and masks personal data that slipped past the allowlist, in every log group.
    if (obs.dataProtection) {
      const identifiers = PROTECTED_DATA.map((name) => `arn:aws:dataprotection::aws:data-identifier/${name}`);
      new logs.CfnAccountPolicy(this, 'DataProtection', {
        policyName: `${prefix}-data-protection`,
        policyType: 'DATA_PROTECTION_POLICY',
        scope: 'ALL',
        policyDocument: JSON.stringify({
          Name: `${prefix}-data-protection`,
          Version: '2021-06-01',
          Statement: [
            { Sid: 'audit', DataIdentifier: identifiers, Operation: { Audit: { FindingsDestination: {} } } },
            { Sid: 'redact', DataIdentifier: identifiers, Operation: { Deidentify: { MaskConfig: {} } } },
          ],
        }),
      });
    }

    // RUM (ADR-0012): technical telemetry only. No cookies (no consent banner needed for it), no X-Ray header (the
    // HTTP API does not continue X-Ray traces; correlation is the client's `traceparent`), no CloudWatch Logs copy.
    const host = new URL(config.domain.origin).host;
    const monitor = (app: RumApp) => {
      const name = `${prefix}-${app}`;
      const created = new rum.CfnAppMonitor(this, `Rum-${app}`, {
        name,
        domainList: [host, ...(config.name === 'prod' ? [`www.${host}`] : [])],
        cwLogEnabled: false,
        customEvents: { status: 'ENABLED' },
        appMonitorConfiguration: {
          allowCookies: false,
          enableXRay: false,
          sessionSampleRate: obs.rumSessionSampleRate,
          telemetries: ['errors', 'performance', 'http'],
        },
        resourcePolicy: {
          policyDocument: JSON.stringify({
            Version: '2012-10-17',
            Statement: [
              {
                Effect: 'Allow',
                Principal: '*',
                Action: 'rum:PutRumEvents',
                Resource: this.formatArn({ service: 'rum', resource: 'appmonitor', resourceName: name }),
              },
            ],
          }),
        },
      });
      new ssm.StringParameter(this, `RumId-${app}`, { parameterName: rumMonitorParameter(config.name, app), stringValue: created.attrId });
      new CfnOutput(this, `RumAppMonitor-${app}`, { value: created.attrId });
      return created;
    };
    this.rumMonitors = { 'landing-page': monitor('landing-page'), 'web-app': monitor('web-app') };

  }
}
