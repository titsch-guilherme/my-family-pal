// Minimum alarms of each component (ADR-0011: "cada componente entrega seus alarmes mínimos"; conditions from
// 08-observabilidade-e-feature-toggles/alertas-e-slos §2). Every alarm notifies the environment topic created by
// `mfp-<env>-observability`; in dev it is e-mail only.
import { Duration } from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as actions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import type * as sns from 'aws-cdk-lib/aws-sns';
import type * as sqs from 'aws-cdk-lib/aws-sqs';
import type { Construct } from 'constructs';

export type Severity = 'critical' | 'high' | 'medium';

export interface AlarmTarget {
  readonly topic: sns.ITopic;
  /** `mfp-<env>`, prefix of every alarm name. */
  readonly prefix: string;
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

/** Lambda: errors > 2% of invocations for 10 min (min. 5 invocations), throttles > 0 for 5 min. */
export const lambdaAlarms = (scope: Construct, target: AlarmTarget, id: string, fn: lambda.IFunction, name: string): void => {
  const period = Duration.minutes(5);
  const errorRate = new cloudwatch.MathExpression({
    expression: 'IF(invocations >= 5, 100 * errors / invocations, 0)',
    usingMetrics: { errors: fn.metricErrors({ period, statistic: 'Sum' }), invocations: fn.metricInvocations({ period, statistic: 'Sum' }) },
    period,
    label: 'error %',
  });
  alarm(scope, target, `${id}ErrorRate`, 'high', `Lambda ${name}: errors above 2% of invocations.`, {
    alarmName: `lambda-${name}-errors`,
    metric: errorRate,
    threshold: 2,
    evaluationPeriods: 2,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
  alarm(scope, target, `${id}Throttles`, 'high', `Lambda ${name}: throttled invocations.`, {
    alarmName: `lambda-${name}-throttles`,
    metric: fn.metricThrottles({ period, statistic: 'Sum' }),
    threshold: 0,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/** Any message in a DLQ for 5 min is critical: an event or outbox record that no retry could deliver. */
export const dlqAlarm = (scope: Construct, target: AlarmTarget, id: string, queue: sqs.IQueue, name: string): void => {
  alarm(scope, target, id, 'critical', `DLQ ${name} has messages.`, {
    alarmName: `dlq-${name}`,
    metric: queue.metricApproximateNumberOfMessagesVisible({ period: Duration.minutes(5), statistic: 'Maximum' }),
    threshold: 0,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/** Oldest message of a projection queue older than 5 min: the projection is behind (RNF-CQRS-CONS-001). */
export const queueAgeAlarm = (scope: Construct, target: AlarmTarget, id: string, queue: sqs.IQueue, name: string): void => {
  alarm(scope, target, id, 'high', `Queue ${name}: oldest message older than 5 minutes.`, {
    alarmName: `queue-${name}-age`,
    metric: queue.metricApproximateAgeOfOldestMessage({ period: Duration.minutes(5), statistic: 'Maximum' }),
    threshold: 300,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/** DynamoDB throttling or system errors > 0 for 5 min. */
export const tableAlarms = (scope: Construct, target: AlarmTarget, id: string, table: dynamodb.ITableV2, name: string): void => {
  const period = Duration.minutes(5);
  // Alarms take no SEARCH: the operations the services use (at most 10 metrics per alarm expression).
  const operations = [
    dynamodb.Operation.GET_ITEM,
    dynamodb.Operation.PUT_ITEM,
    dynamodb.Operation.UPDATE_ITEM,
    dynamodb.Operation.DELETE_ITEM,
    dynamodb.Operation.QUERY,
    dynamodb.Operation.BATCH_GET_ITEM,
    dynamodb.Operation.BATCH_WRITE_ITEM,
    dynamodb.Operation.TRANSACT_GET_ITEMS,
    dynamodb.Operation.TRANSACT_WRITE_ITEMS,
  ];
  alarm(scope, target, `${id}Throttles`, 'critical', `DynamoDB ${name}: throttled requests.`, {
    alarmName: `dynamodb-${name}-throttles`,
    metric: table.metricThrottledRequestsForOperations({ operations, period }),
    threshold: 0,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
  alarm(scope, target, `${id}SystemErrors`, 'critical', `DynamoDB ${name}: system errors.`, {
    alarmName: `dynamodb-${name}-system-errors`,
    metric: table.metricSystemErrorsForOperations({ operations, period }),
    threshold: 0,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
  });
};

/** EventBridge rule with failed invocations of its target for 5 min. */
export const ruleAlarm = (scope: Construct, target: AlarmTarget, id: string, ruleName: string, busName: string): void => {
  alarm(scope, target, id, 'high', `EventBridge rule ${ruleName}: failed invocations.`, {
    alarmName: `events-${ruleName}-failed`,
    metric: new cloudwatch.Metric({
      namespace: 'AWS/Events',
      metricName: 'FailedInvocations',
      dimensionsMap: { EventBusName: busName, RuleName: ruleName },
      period: Duration.minutes(5),
      statistic: 'Sum',
    }),
    threshold: 0,
    evaluationPeriods: 1,
    comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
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
