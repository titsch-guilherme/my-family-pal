// `mfp-<env>-monitoring`: API alarms, Cognito trigger alarms and the dashboards "Visão geral" and "Mensageria e dados"
// (alertas-e-slos §2 and §3). Separate from `mfp-<env>-observability` because it needs the HTTP API id, and the API
// stack depends on the service stacks (their integrations), which depend on the observability topic. The id is read
// from SSM at deploy time (`/mfp/<env>/api/id`), so no cross-stack export ties this stack to the API's lifecycle.
// The "Assistente" dashboard comes with the api-agente; "Custos" with the billing widgets (PQ-038).
import { Duration, Stack, type StackProps } from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { api5xxAlarm, apiLatencyAlarm, lambdaAlarms, type AlarmTarget } from './observability/alarms.ts';

/** Services whose EMF metrics the dashboards show (namespace `MyFamilyPal/<service>`). */
const SERVICES = ['servico-identidade-familia', 'servico-saude', 'servico-alimentacao', 'servico-lista-de-espera'] as const;

export interface MonitoringStackProps extends StackProps {
  readonly alarms: AlarmTarget;
}

export class MonitoringStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: MonitoringStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}`;
    const apiId = ssm.StringParameter.valueForStringParameter(this, `/mfp/${config.name}/api/id`);
    const target = props.alarms;

    api5xxAlarm(this, target, 'Api5xx', apiId);
    apiLatencyAlarm(this, target, 'ApiLatency', apiId);
    // Cognito triggers (alertas-e-slos §2, "Cognito/Auth"): a failing pre token generation blocks every login, a failing
    // pre authentication every password sign-in, and custom message every code e-mail (ADR-0071; TRV-017). Cognito calls
    // them, so the API shows no 5xx when they fail.
    for (const trigger of ['presignup', 'pretoken', 'preauth', 'custommessage']) {
      const fn = lambda.Function.fromFunctionName(this, `Trigger-${trigger}`, `${prefix}-identidade-familia-${trigger}`);
      lambdaAlarms(this, target, `Trigger${trigger}`, fn, `identidade-familia-${trigger}`);
    }

    this.dashboards(config, prefix, apiId);
  }

  private dashboards(config: EnvConfig, prefix: string, apiId: string): void {
    const period = Duration.minutes(5);
    const api = (metricName: string, statistic = 'Sum') =>
      new cloudwatch.Metric({ namespace: 'AWS/ApiGateway', metricName, dimensionsMap: { ApiId: apiId }, period, statistic, label: metricName });
    const search = (expression: string, label: string) => new cloudwatch.MathExpression({ expression, period, label });
    const lambdaSearch = (metric: string, stat: string) =>
      search(`SEARCH('{AWS/Lambda,FunctionName} MetricName="${metric}" FunctionName="${prefix}-"', '${stat}', 300)`, metric);
    // A SEARCH schema matches only metrics with exactly these dimensions: `CommandRejected` also carries `reason`.
    const emf = (service: string, metric: string, dimensions = 'service,env,operation', stat = 'Sum') =>
      search(`SEARCH('{MyFamilyPal/${service},${dimensions}} MetricName="${metric}" env="${config.name}"', '${stat}', 300)`, metric);

    new cloudwatch.Dashboard(this, 'Overview', {
      dashboardName: `${prefix}-visao-geral`,
      defaultInterval: Duration.days(1),
      widgets: [
        [
          new cloudwatch.GraphWidget({ title: 'API: requisições e erros', left: [api('Count'), api('4xx'), api('5xx')], width: 12 }),
          new cloudwatch.GraphWidget({ title: 'API: latência (p50/p95, ms)', left: [api('Latency', 'p50'), api('Latency', 'p95')], width: 12 }),
        ],
        [
          new cloudwatch.GraphWidget({ title: 'Lambda: erros por função', left: [lambdaSearch('Errors', 'Sum')], width: 8 }),
          new cloudwatch.GraphWidget({ title: 'Lambda: duração p95 (ms)', left: [lambdaSearch('Duration', 'p95')], width: 8 }),
          new cloudwatch.GraphWidget({ title: 'Lambda: throttles', left: [lambdaSearch('Throttles', 'Sum')], width: 8 }),
        ],
        SERVICES.map(
          (service) =>
            new cloudwatch.GraphWidget({
              title: `${service}: commands`,
              left: [emf(service, 'CommandAccepted'), emf(service, 'CommandRejected', 'service,env,operation,reason'), emf(service, 'CommandFailed')],
              width: 24 / SERVICES.length,
            }),
        ),
      ],
    });

    const sqsSearch = (metric: string, stat: string, filter: string) =>
      search(`SEARCH('{AWS/SQS,QueueName} MetricName="${metric}" QueueName="${prefix}-" ${filter}', '${stat}', 300)`, metric);
    new cloudwatch.Dashboard(this, 'Messaging', {
      dashboardName: `${prefix}-mensageria-e-dados`,
      defaultInterval: Duration.days(1),
      widgets: [
        [
          new cloudwatch.GraphWidget({ title: 'DLQs: mensagens visíveis', left: [sqsSearch('ApproximateNumberOfMessagesVisible', 'Maximum', 'dlq')], width: 12 }),
          new cloudwatch.GraphWidget({ title: 'Filas: idade da mensagem mais antiga (s)', left: [sqsSearch('ApproximateAgeOfOldestMessage', 'Maximum', 'NOT dlq')], width: 12 }),
        ],
        [
          new cloudwatch.GraphWidget({
            title: 'Lag de projeção (s, p95/p99)',
            left: SERVICES.flatMap((service) => [
              search(`SEARCH('{MyFamilyPal/${service},service,env,projection} MetricName="ProjectionLagSeconds" env="${config.name}"', 'p95', 300)`, 'p95'),
              search(`SEARCH('{MyFamilyPal/${service},service,env,projection} MetricName="ProjectionLagSeconds" env="${config.name}"', 'p99', 300)`, 'p99'),
            ]),
            width: 12,
          }),
          new cloudwatch.GraphWidget({
            title: 'Falhas de projeção e EventBridge',
            left: [
              ...SERVICES.map((service) =>
                search(`SEARCH('{MyFamilyPal/${service},service,env,projection} MetricName="ProjectionFailed" env="${config.name}"', 'Sum', 300)`, 'ProjectionFailed'),
              ),
              search(`SEARCH('{AWS/Events,EventBusName,RuleName} MetricName="FailedInvocations"', 'Sum', 300)`, 'FailedInvocations'),
            ],
            width: 12,
          }),
        ],
        [
          new cloudwatch.GraphWidget({
            title: 'DynamoDB: throttling e erros de sistema',
            left: [
              search(`SEARCH('{AWS/DynamoDB,TableName,Operation} MetricName="ThrottledRequests" TableName="${prefix}-"', 'Sum', 300)`, 'ThrottledRequests'),
              search(`SEARCH('{AWS/DynamoDB,TableName,Operation} MetricName="SystemErrors" TableName="${prefix}-"', 'Sum', 300)`, 'SystemErrors'),
            ],
            width: 12,
          }),
          new cloudwatch.GraphWidget({
            title: 'DynamoDB: capacidade consumida',
            left: [
              search(`SEARCH('{AWS/DynamoDB,TableName} MetricName="ConsumedReadCapacityUnits" TableName="${prefix}-"', 'Sum', 300)`, 'read'),
              search(`SEARCH('{AWS/DynamoDB,TableName} MetricName="ConsumedWriteCapacityUnits" TableName="${prefix}-"', 'Sum', 300)`, 'write'),
            ],
            width: 12,
          }),
        ],
      ],
    });
  }
}
