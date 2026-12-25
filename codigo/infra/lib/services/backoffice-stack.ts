// `mfp-<env>-backoffice-api`: the management HTTP API (ADR-0061), apart from the families' one, with the authorizer of the
// operators' pool, so a family token opens nothing here (RN-BKO-API-001). The first functions are the backoffice's own
// (ADR-0069): commands and queries have separate roles, and only the commands may change the pool.
import { CfnOutput, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { mcpUrl } from '../backoffice-identity-stack.ts';
import { serviceDist } from '../paths.ts';
import { retainInProd } from '../removal.ts';
import { pseudonymSecretAccess, serviceFunctions, serviceRoutes } from './cqrs-service.ts';
import { grantManagement, managementVariables, type ManagementAccess, type ManagementResources } from './management-access.ts';
import { testAccountKeySecretName } from './identidade-familia-stack.ts';

export interface BackofficeStackProps extends StackProps, ManagementResources {
  readonly userPool: cognito.UserPool;
  readonly exportBucket: s3.IBucket;
  readonly version: string;
}

/** Seconds. A search or an export of a long period reads one partition per day; the API gives up at 30. */
const TIMEOUT = 25;
const CHANGE_POOL = [
  'cognito-idp:AdminCreateUser',
  'cognito-idp:AdminDeleteUser',
  'cognito-idp:AdminDisableUser',
  'cognito-idp:AdminAddUserToGroup',
  'cognito-idp:AdminRemoveUserFromGroup',
  'cognito-idp:AdminUserGlobalSignOut',
];

export class BackofficeStack extends Stack {
  readonly api: apigw.HttpApi;
  /** For the other services to serve their management operations here (ADR-0061). */
  readonly management: ManagementAccess;

  constructor(scope: Construct, id: string, config: EnvConfig, backoffice: NonNullable<EnvConfig['backoffice']>, props: BackofficeStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-backoffice`;

    const api = new apigw.HttpApi(this, 'Api', {
      apiName: `${prefix}-api`,
      corsPreflight: {
        allowOrigins: backoffice.logouts.map((url) => new URL(url).origin),
        allowMethods: [apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.POST, apigw.CorsHttpMethod.OPTIONS],
        // `x-time-zone`: the operator's IANA zone, for the queries that depend on what "today" is (DEC-1410).
        allowHeaders: ['authorization', 'content-type', 'idempotency-key', 'x-correlation-id', 'traceparent', 'x-time-zone', 'x-mfp-admin-params'],
        exposeHeaders: ['x-correlation-id', 'traceparent', 'retry-after'],
      },
    });
    this.api = api;
    const accessLogs = new logs.LogGroup(this, 'AccessLogs', {
      logGroupName: `/mfp/${config.name}/backoffice-api/access`,
      retention: config.observability.logRetentionDays,
      removalPolicy: retainInProd(config),
    });
    const stage = api.defaultStage?.node.defaultChild as apigw.CfnStage;
    stage.accessLogSettings = {
      destinationArn: accessLogs.logGroupArn,
      format: JSON.stringify({
        requestId: '$context.requestId',
        routeKey: '$context.routeKey',
        status: '$context.status',
        latencyMs: '$context.responseLatency',
        integrationRequestId: '$context.integration.requestId',
        integrationError: '$context.integrationErrorMessage',
        authorizerError: '$context.authorizer.error',
      }),
    };
    // Of all the operators together. Each one has a limit of its own in the services (RN-BKO-API-006), which must come first.
    stage.defaultRouteSettings = { throttlingBurstLimit: 200, throttlingRateLimit: 100 };
    const authorizer = new HttpJwtAuthorizer('Operators', props.userPool.userPoolProviderUrl, {
      authorizerName: 'operators',
      // A token of the web has no audience, and API Gateway then compares the app client; one of the MCP carries its address.
      jwtAudience: [props.webClient.userPoolClientId, mcpUrl(backoffice)],
    });
    const { key, userPool, webClient, mcpClients, controlTable, auditTable } = props;
    this.management = { api, authorizer, key, userPool, webClient, mcpClients, controlTable, auditTable };

    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      NODE_OPTIONS: '--enable-source-maps',
      ...managementVariables(this, this.management),
      // What the operator reads about each client (RF-BKO-MCP-004 and RF-BKO-MCP-007).
      MCP_CLIENTS: this.toJsonString(Object.fromEntries(Object.entries(backoffice.mcpClients).map(([id, { name, callbacks }]) => [mcpClients[id]?.userPoolClientId, { name, redirect: callbacks.join(', ') }]))),
      EXPORT_BUCKET: props.exportBucket.bucketName,
      ...pseudonym.variables,
    });
    // E2E test operators (DEC-1205): never in prod (`validate` refuses the configuration; this is the second lock). Same
    // key as the test accounts of the app, by name: the function reads the value at the cold start.
    const testOperators = config.auth.testAccounts && config.name !== 'prod';
    const testKeyName = testAccountKeySecretName(config.name);
    const command = fn('Command', serviceDist('backoffice', 'command-side', 'commands'), 'index.handler', testOperators ? { TEST_OPERATORS: 'enabled', TEST_OPERATOR_KEY_ID: testKeyName } : {}, TIMEOUT);
    if (testOperators) secretsmanager.Secret.fromSecretNameV2(this, 'TestAccountKey', testKeyName).grantRead(command);
    const query = fn('Query', serviceDist('backoffice', 'command-side', 'queries'), 'index.handler', {}, TIMEOUT);

    const onPool = (target: lambda.Function, actions: string[]) =>
      target.addToRolePolicy(new iam.PolicyStatement({ actions, resources: [props.userPool.userPoolArn] }));
    grantManagement(command, 'command', this.management);
    grantManagement(query, 'query', this.management);
    onPool(command, ['cognito-idp:ListUsers', ...CHANGE_POOL]);
    onPool(query, ['cognito-idp:ListUsers']);
    // The approval of one action of an MCP client (DEC-1460), and the last access of each operator.
    controlTable.grant(command, 'dynamodb:UpdateItem');
    // The queries only note the last access: they never approve an action.
    query.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:UpdateItem'], resources: [controlTable.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['ACTIVITY#*'] } } }));
    for (const target of [command, query]) {
      pseudonym.grantRead(target);
      controlTable.grant(target, 'dynamodb:GetItem');
      // Only here is the trail read; nobody may change or delete a record.
      // The days of the trail, not its index: the timelines read that one.
      target.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:Query'], resources: [auditTable.tableArn] }));
    }

    // Writes the exported file and signs the link that reads it.
    command.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject', 's3:GetObject'], resources: [props.exportBucket.arnForObjects('audit/*')] }));

    const { commands } = serviceRoutes({ api, authorizer, slug: 'backoffice', command, query });
    if (testOperators) {
      // No JWT: the service checks the test key itself (RN-BKO-ACESSO-010).
      for (const name of ['CreateTestOperator', 'DeleteTestOperator']) {
        api.addRoutes({ path: `/api/backoffice/v1/commands/${name}`, methods: [apigw.HttpMethod.POST], integration: commands });
      }
    }
    new CfnOutput(this, 'ApiUrl', { value: api.apiEndpoint });
  }
}
