// `mfp-<env>-api`: public HTTP API with the Cognito JWT authorizer (signature, iss, client_id/aud, exp). The services
// add their routes to it. Access logs without bodies or tokens.
import { CfnOutput, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import * as logs from 'aws-cdk-lib/aws-logs';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../envs/_schema.ts';
import { retainInProd } from './removal.ts';

export interface ApiStackProps extends StackProps {
  readonly userPool: cognito.UserPool;
  readonly clients: readonly cognito.IUserPoolClient[];
}

export class ApiStack extends Stack {
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;

  constructor(scope: Construct, id: string, config: EnvConfig, props: ApiStackProps) {
    super(scope, id, props);
    this.api = new apigw.HttpApi(this, 'Api', {
      apiName: `mfp-${config.name}-api`,
      corsPreflight: {
        allowOrigins: [...config.api.corsOrigins],
        allowMethods: [apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.POST, apigw.CorsHttpMethod.OPTIONS],
        // `x-time-zone`: the device's IANA zone every `/api/health` and `/api/nutrition` call carries (local date, DEC-120, DEC-333).
        allowHeaders: ['authorization', 'content-type', 'idempotency-key', 'x-family-id', 'x-correlation-id', 'traceparent', 'x-time-zone'],
        exposeHeaders: ['x-correlation-id', 'traceparent', 'retry-after'],
      },
    });
    const accessLogs = new logs.LogGroup(this, 'AccessLogs', {
      logGroupName: `/mfp/${config.name}/api/access`,
      retention: config.observability.logRetentionDays,
      removalPolicy: retainInProd(config),
    });
    const stage = this.api.defaultStage?.node.defaultChild as apigw.CfnStage;
    stage.accessLogSettings = {
      destinationArn: accessLogs.logGroupArn,
      format: JSON.stringify({
        requestId: '$context.requestId',
        routeKey: '$context.routeKey',
        status: '$context.status',
        latencyMs: '$context.responseLatency',
        // Lambda request id: the `request_id` of the service log lines of the same request (padroes-obrigatorios §1).
        integrationRequestId: '$context.integration.requestId',
        integrationLatencyMs: '$context.integrationLatency',
        integrationError: '$context.integrationErrorMessage',
        authorizerError: '$context.authorizer.error',
      }),
    };
    stage.defaultRouteSettings = { throttlingBurstLimit: config.api.throttle.burst, throttlingRateLimit: config.api.throttle.rate };

    this.authorizer = new HttpJwtAuthorizer('Cognito', props.userPool.userPoolProviderUrl, {
      authorizerName: 'cognito',
      jwtAudience: props.clients.map((c) => c.userPoolClientId),
    });

    new CfnOutput(this, 'ApiUrl', { value: this.api.apiEndpoint });
  }
}
