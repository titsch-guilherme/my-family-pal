// `mfp-org-billing` (management account): one AWS Budget per workload account (RNF-CUSTOS-003/009, PQ-068) and the
// Cost Anomaly Detection monitor and subscription (RNF-CUSTOS-004). All of them exist since 2026-12-12 (DEC-013) and
// are imported, so their names are the live ones. The alert e-mail comes from MFP_BILLING_ALERT_EMAIL.
// The cost allocation tags (`env`, `component`, `layer`) are activated after the first tagged resources report cost:
// `aws ce update-cost-allocation-tags-status` (07-devops/infra-como-codigo §6).
import { RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as budgets from 'aws-cdk-lib/aws-budgets';
import * as ce from 'aws-cdk-lib/aws-ce';
import type { Construct } from 'constructs';
import type { OrgConfig } from '../../envs/_org-schema.ts';
import { logicalId } from './ids.ts';

export class BillingStack extends Stack {
  constructor(scope: Construct, id: string, config: OrgConfig, props: StackProps) {
    super(scope, id, props);
    const subscribers = [{ subscriptionType: 'EMAIL', address: config.billing.alertEmail }];

    for (const budget of config.billing.budgets) {
      const notification = (notificationType: 'ACTUAL' | 'FORECASTED', threshold: number) => ({
        notification: { notificationType, comparisonOperator: 'GREATER_THAN', threshold, thresholdType: 'PERCENTAGE' },
        subscribers,
      });
      const resource = new budgets.CfnBudget(this, `Budget-${budget.account}`, {
        budget: {
          budgetName: budget.name,
          budgetType: 'COST',
          timeUnit: 'MONTHLY',
          budgetLimit: { amount: budget.monthlyUsd, unit: 'USD' },
          filterExpression: { dimensions: { key: 'LINKED_ACCOUNT', values: [config.accounts[budget.account]] } },
          metrics: ['UnblendedCost'],
        },
        notificationsWithSubscribers: [
          ...budget.alertsPercentActual.map((p) => notification('ACTUAL', p)),
          ...budget.alertsPercentForecast.map((p) => notification('FORECASTED', p)),
        ],
      });
      resource.overrideLogicalId(logicalId.budget(budget.account));
      resource.applyRemovalPolicy(RemovalPolicy.RETAIN);
    }

    const monitor = new ce.CfnAnomalyMonitor(this, 'AnomalyMonitor', {
      monitorName: config.billing.anomaly.monitorName,
      monitorType: 'DIMENSIONAL',
      monitorDimension: 'SERVICE',
    });
    monitor.overrideLogicalId(logicalId.anomalyMonitor);
    monitor.applyRemovalPolicy(RemovalPolicy.RETAIN);

    const subscription = new ce.CfnAnomalySubscription(this, 'AnomalySubscription', {
      subscriptionName: config.billing.anomaly.subscriptionName,
      frequency: 'DAILY',
      monitorArnList: [monitor.attrMonitorArn],
      subscribers: [{ type: 'EMAIL', address: config.billing.alertEmail }],
      // As set on 2026-12-12: impact of at least US$ 5 and 40% above the expected spend.
      thresholdExpression: JSON.stringify({
        And: [
          { Dimensions: { Key: 'ANOMALY_TOTAL_IMPACT_ABSOLUTE', MatchOptions: ['GREATER_THAN_OR_EQUAL'], Values: [String(config.billing.anomaly.thresholdUsd)] } },
          { Dimensions: { Key: 'ANOMALY_TOTAL_IMPACT_PERCENTAGE', MatchOptions: ['GREATER_THAN_OR_EQUAL'], Values: [String(config.billing.anomaly.thresholdPercent)] } },
        ],
      }),
    });
    subscription.overrideLogicalId(logicalId.anomalySubscription);
    subscription.applyRemovalPolicy(RemovalPolicy.RETAIN);
  }
}
