// `mfp-<env>-backoffice-api`: the management HTTP API (ADR-0061), apart from the families' one, with the authorizer of the
// operators' pool, so a family token opens nothing here (RN-BKO-API-001). The first functions are the backoffice's own
// (ADR-0069): commands and queries have separate roles, and only the commands may change the pool.
import { CfnOutput, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { serviceDist } from '../paths.ts';
import { retainInProd } from '../removal.ts';
import { pseudonymSecretAccess, serviceFunctions, serviceRoutes } from './cqrs-service.ts';
import { testAccountKeySecretName } from './identidade-familia-stack.ts';

export interface BackofficeStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly userPool: cognito.UserPool;
  readonly webClient: cognito.IUserPoolClient;
  readonly controlTable: dynamodb.ITableV2;
  readonly auditTable: dynamodb.ITableV2;
  readonly exportBucket: s3.IBucket;
  readonly version: string;
}

/** Seconds. A search or an export of a long period reads one partition per day; the API gives up at 30. */
const TIMEOUT = 25;
const READ_POOL = ['cognito-idp:AdminGetUser', 'cognito-idp:AdminListGroupsForUser', 'cognito-idp:ListUsers'];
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

  constructor(scope: Construct, id: string, config: EnvConfig, backoffice: NonNullable<EnvConfig['backoffice']>, props: BackofficeStackProps) {
    super(scope, id, props);
    const prefix = `mfp-${config.name}-backoffice`;

    const api = new apigw.HttpApi(this, 'Api', {
      apiName: `${prefix}-api`,
      corsPreflight: {
        allowOrigins: backoffice.logouts.map((url) => new URL(url).origin),
        allowMethods: [apigw.CorsHttpMethod.GET, apigw.CorsHttpMethod.POST, apigw.CorsHttpMethod.OPTIONS],
        allowHeaders: ['authorization', 'content-type', 'idempotency-key', 'x-correlation-id', 'traceparent', 'x-mfp-admin-params'],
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
    stage.defaultRouteSettings = { throttlingBurstLimit: 50, throttlingRateLimit: 20 };
    const authorizer = new HttpJwtAuthorizer('Operators', props.userPool.userPoolProviderUrl, {
      authorizerName: 'operators',
      jwtAudience: [props.webClient.userPoolClientId],
    });

    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      NODE_OPTIONS: '--enable-source-maps',
      USER_POOL_ID: props.userPool.userPoolId,
      CONTROL_TABLE: props.controlTable.tableName,
      AUDIT_TABLE: props.auditTable.tableName,
      EXPORT_BUCKET: props.exportBucket.bucketName,
      OPERATOR_CLIENTS: this.toJsonString({ [props.webClient.userPoolClientId]: 'web' }),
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
    onPool(command, [...READ_POOL, ...CHANGE_POOL]);
    onPool(query, READ_POOL);
    for (const target of [command, query]) {
      pseudonym.grantRead(target);
      props.controlTable.grant(target, 'dynamodb:GetItem', 'dynamodb:PutItem', ...(target === command ? ['dynamodb:DeleteItem'] : []));
      // The trail is append-only: no function may change or delete a record.
      props.auditTable.grant(target, 'dynamodb:PutItem', 'dynamodb:Query');
      props.key.grantEncryptDecrypt(target);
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
