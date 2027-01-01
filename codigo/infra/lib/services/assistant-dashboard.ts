// Dashboard "Assistente" (alertas-e-slos §3): use, cost in tokens, time, tools and what was refused. Read from the events
// of the service, which carry codes and counts and never text, and from the metrics Bedrock publishes by itself. There are
// none of these for a model of the API of Anthropic: its use and errors are in the console of Anthropic.
import { Duration } from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import type { ILogGroup } from 'aws-cdk-lib/aws-logs';
import type { Construct } from 'constructs';
import type { AssistantModel } from './assistant-model.ts';

const PERIOD = Duration.minutes(5);

export const assistantDashboard = (scope: Construct, name: string, logGroup: ILogGroup, { provider, id }: AssistantModel): void => {
  const events = (title: string, ...queryLines: string[]) =>
    new cloudwatch.LogQueryWidget({ title, logGroupNames: [logGroup.logGroupName], queryLines, view: cloudwatch.LogQueryVisualizationType.TABLE, width: 12 });
  const model = (metricName: string, statistic: string) =>
    new cloudwatch.Metric({ namespace: 'AWS/Bedrock', metricName, dimensionsMap: { ModelId: id }, period: PERIOD, statistic, label: `${metricName} ${statistic}` });
  const filter = (metricName: string) =>
    new cloudwatch.MathExpression({ expression: `SEARCH('{AWS/Bedrock/Guardrails,GuardrailArn,GuardrailVersion} MetricName="${metricName}"', 'Sum', 300)`, period: PERIOD, label: metricName });

  new cloudwatch.Dashboard(scope, 'Dashboard', {
    dashboardName: name,
    defaultInterval: Duration.days(1),
    widgets: [
      [
        events(
          'Pedidos por dia: tokens e duração',
          'filter event = "turn.completed"',
          'stats count(*) as pedidos, sum(input_tokens) as entrada, sum(output_tokens) as saida, sum(cache_read_tokens) as cache_lido, sum(cache_write_tokens) as cache_gravado, pct(duration_ms, 50) as p50_ms, pct(duration_ms, 95) as p95_ms by bin(1d)',
        ),
        events('Falhas, recusas e limites', 'filter event in ["turn.failed", "turn.refused", "turn.limited", "tool.blocked", "tool.repeated"]', 'stats count(*) as total by event, coalesce(reason, `limit`) as motivo', 'sort total desc'),
      ],
      [
        events('Ferramentas', 'filter event = "tool.finished"', 'stats count(*) as chamadas, pct(duration_ms, 95) as p95_ms by tool, outcome', 'sort chamadas desc'),
        new cloudwatch.GraphWidget({ title: 'Filtro de conteúdo', left: [filter('Invocations'), filter('InvocationsIntervened')], width: 12 }),
      ],
      ...(provider === 'bedrock' ? [[
        new cloudwatch.GraphWidget({ title: 'Modelo: chamadas e erros', left: [model('Invocations', 'Sum'), model('InvocationClientErrors', 'Sum'), model('InvocationServerErrors', 'Sum'), model('InvocationThrottles', 'Sum')], width: 12 }),
        new cloudwatch.GraphWidget({ title: 'Modelo: primeiro texto e resposta (ms)', left: [model('TimeToFirstToken', 'p95'), model('InvocationLatency', 'p95')], width: 12 }),
      ]] : []),
    ],
  });
};
