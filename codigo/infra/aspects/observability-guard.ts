// Fails the synth when a resource breaks the telemetry rules that IaC owns (padroes-obrigatorios §3, ADR-0010, ADR-0014):
// every log group has a retention, and every function of the project has X-Ray Active Tracing and its own log group
// (an implicit `/aws/lambda/*` group would keep logs forever). Functions created by the CDK itself for custom
// resources (singletons) are out of scope.
import { Annotations, Token, type IAspect } from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import type { IConstruct } from 'constructs';

const isCdkFrameworkFunction = (node: IConstruct): boolean =>
  node.node.scopes.some((scope) => /^(SingletonLambda|AWS[0-9a-f]{32}|Custom::|CustomResourceProvider|LogRetention)/.test(scope.node.id));

export class ObservabilityGuard implements IAspect {
  visit(node: IConstruct): void {
    if (node instanceof logs.CfnLogGroup) {
      if (node.retentionInDays === undefined) Annotations.of(node).addError('Log group without retention (padroes-obrigatorios §3).');
      return;
    }
    if (node instanceof lambda.CfnFunction && !isCdkFrameworkFunction(node)) {
      const tracing = node.tracingConfig as lambda.CfnFunction.TracingConfigProperty | undefined;
      if (!tracing || (!Token.isUnresolved(tracing) && tracing.mode !== 'Active')) {
        Annotations.of(node).addError('Function without X-Ray Active Tracing (ADR-0010).');
      }
      const logging = node.loggingConfig as lambda.CfnFunction.LoggingConfigProperty | undefined;
      if (!logging?.logGroup) Annotations.of(node).addError('Function without its own log group with retention (ADR-0014).');
    }
  }
}
