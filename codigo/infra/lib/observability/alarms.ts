// Alarms of the environment (ADR-0011, ADR-0073; conditions from 08-observabilidade-e-feature-toggles/alertas-e-slos
// §2). Account-wide alarms replace the per-resource ones; a component adds an alarm only for what the account-wide
// ones cannot see (a DLQ in prod, the API). Every alarm notifies the environment topic created by
// `mfp-<env>-observability`; in dev it is e-mail only.
import { Duration, Stack } from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as sns from 'aws-cdk-lib/aws-sns';
import type * as sqs from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';

export type Severity = 'critical' | 'high' | 'medium';

export interface AlarmTarget {
  readonly topic: sns.ITopic;
  /** `mfp-<env>`, prefix of every alarm name. */
  readonly prefix: string;
  /** One alarm per DLQ (prod); dev relies on the account-wide Lambda error alarm (ADR-0073). */
  readonly dlqAlarms: boolean;
}

export const alarm = (scope: Construct, target: AlarmTarget, id: string, severity: Severity, description: string, props: cloudwatch.AlarmProps) => {
  const created = new cloudwatch.Alarm(scope, id, {
    ...props,
    alarmName: `${target.prefix}-${severity}-${props.alarmName}`,
    alarmDescription: `[${severity}] ${description} Runbook: 04-componentes/<componente>/docs/runbook.`,
    treatMissingData: props.treatMissingData ?? cloudwatch.TreatMissingData.NOT_BREACHING,
  });
  created.addAlarmAction(new actions.SnsAction(target.topic));
  if (severity === 'critical') created.addOkAction(new actions.SnsAction(target.topic));
  return created;
};

/** Any message in a DLQ for 5 min is critical: an event or outbox record that no retry could deliver. */
export const dlqAlarm = (scope: Construct, target: AlarmTarget, id: string, queue: sqs.IQueue, name: string): void => {
  // Dev has none (ADR-0073): every DLQ is fed by a Lambda that failed, which the account-wide error alarm already
  // reports; the dashboard "Mensageria e dados" shows the queues.
  if (!target.dlqAlarms) return;
  alarm(scope, target, id, 'critical', `DLQ ${name} has messages.`, {
    alarmName: `dlq-${name}`,
    metric: queue.metricApproximateNumberOfMessagesVisible({ period: Duration.minutes(5), statistic: 'Maximum' }),
    threshold: 0,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/**
 * Account-wide alarms of the environment (ADR-0073): one alarm per signal on the metrics CloudWatch aggregates for the
 * whole account and region, in place of one per function, queue, rule or table. Each alarm metric costs US$ 0,10/month
 * and the free tier (10) is shared by the organization, so per-resource alarms grew with every service (~450 alarm
 * metrics in dev + prod in 2026-12). The dashboards show which resource it was.
 */
export const accountAlarms = (scope: Construct, target: AlarmTarget, lambdaErrorsThreshold: number): void => {
  const period = Duration.minutes(5);
  const account = (namespace: string, metricName: string) => new cloudwatch.Metric({ namespace, metricName, period, statistic: 'Sum' });
  const anyAbove = { threshold: 0, evaluationPeriods: 1, comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD };
  // Unhandled errors of any function, Cognito triggers and scheduled jobs included: a service answers domain errors,
  // so a Lambda error is a bug or a dependency down (a DynamoDB throttle or system error that outlived the SDK retries
  // ends here too, and the message of a consumer that keeps failing goes to its DLQ after it).
  alarm(scope, target, 'LambdaErrors', 'high', 'Lambda: unhandled errors in some function of the account (dashboard "Visão geral", erros por função).', {
    alarmName: 'lambda-errors',
    metric: account('AWS/Lambda', 'Errors'),
    ...anyAbove,
    threshold: lambdaErrorsThreshold,
  });
  alarm(scope, target, 'LambdaThrottles', 'high', 'Lambda: throttled invocations in the account (concurrency quota).', {
    alarmName: 'lambda-throttles',
    metric: account('AWS/Lambda', 'Throttles'),
    ...anyAbove,
  });
  alarm(scope, target, 'EventsFailed', 'high', 'EventBridge: a rule failed to invoke its target (dashboard "Mensageria e dados").', {
    alarmName: 'events-failed',
    metric: account('AWS/Events', 'FailedInvocations'),
    ...anyAbove,
  });
  // A consumer that gives messages back to the queue succeeds, so the error alarm never sees it. In prod its DLQ has an
  // alarm; where there is none, the failures of an hour tell: a message that used its 5 deliveries passes the limit.
  if (!target.dlqAlarms)
    alarm(scope, target, 'ConsumerFailures', 'high', 'Consumers of events: messages going back to the queue (dashboard of the service, ProjectionFailed by projection).', {
      alarmName: 'consumer-failures',
      metric: new cloudwatch.Metric({ namespace: 'MyFamilyPal', metricName: 'EventFailed', dimensionsMap: { service: 'all', env: target.prefix.replace(/^mfp-/, '') }, period: Duration.hours(1), statistic: 'Sum' }),
      ...anyAbove,
      threshold: 4,
    });
};

/** HTTP API: 5xx > 5% for 10 min with at least 20 requests per 5 min (alertas-e-slos §2, RNF-DISP-001). */
export const api5xxAlarm = (scope: Construct, target: AlarmTarget, id: string, apiId: string): void => {
  const period = Duration.minutes(5);
  const metric = (metricName: string) =>
    new cloudwatch.Metric({ namespace: 'AWS/ApiGateway', metricName, dimensionsMap: { ApiId: apiId }, period, statistic: 'Sum' });
  alarm(scope, target, id, 'critical', 'API: 5xx above 5% of requests.', {
    alarmName: 'api-5xx',
    metric: new cloudwatch.MathExpression({
      expression: 'IF(requests >= 20, 100 * errors / requests, 0)',
      usingMetrics: { errors: metric('5xx'), requests: metric('Count') },
      period,
      label: '5xx %',
    }),
    threshold: 5,
    evaluationPeriods: 2,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/** Query p95 latency above 1 s for 15 min (alertas-e-slos §2, medium). */
export const apiLatencyAlarm = (scope: Construct, target: AlarmTarget, id: string, apiId: string): void => {
  alarm(scope, target, id, 'medium', 'API: p95 latency above 1 s.', {
    alarmName: 'api-latency-p95',
    metric: new cloudwatch.Metric({
      namespace: 'AWS/ApiGateway',
      metricName: 'Latency',
      dimensionsMap: { ApiId: apiId },
      period: Duration.minutes(5),
      statistic: 'p95',
    }),
    threshold: 1000,
    evaluationPeriods: 3,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/**
 * Lets the alarms of the topic's account publish to it. `enforceSSL` writes a topic policy, which replaces the default
 * one: without this statement the alarm fires and no e-mail leaves, with no error in the stack.
 */
export function allowAlarmsToPublish(topic: sns.Topic): void {
  topic.addToResourcePolicy(
    new iam.PolicyStatement({
      sid: 'AlarmsPublish',
      principals: [new iam.ServicePrincipal('cloudwatch.amazonaws.com')],
      actions: ['sns:Publish'],
      resources: [topic.topicArn],
      conditions: { StringEquals: { 'aws:SourceAccount': Stack.of(topic).account } },
    }),
  );
}
