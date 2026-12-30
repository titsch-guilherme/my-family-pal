// `mfp-<env>-mcp-membros`: the MCP server of the members (ADR-0084), on two routes of the public API. It checks the token
// itself, because the 401 has to say where to sign in. For the data of the family it has no access of its own: it calls an API
// apart, with the routes of the services, that only takes the short token the family service signs for it (DEC-2453).
import { Duration, RemovalPolicy, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import { HttpLambdaAuthorizer, HttpLambdaResponseType } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { E2eReader } from '../e2e-reader.ts';
import { MEMBER_MCP_PATHS, memberMcpTestClientParameter, memberMcpUrl } from '../member-mcp-login.ts';
import { mcpMembersDist } from '../paths.ts';
import { retainInProd } from '../removal.ts';
import { MEMBER_MCP_SOURCE } from './agente-stack.ts';
import { pseudonymSecretAccess, serviceFunctions, type ServiceSides } from './cqrs-service.ts';
import type { MemberMcpFunctions } from './identidade-familia-stack.ts';

export interface McpMembersStackProps extends StackProps {
  readonly memberMcp: NonNullable<EnvConfig['auth']['memberMcp']>;
  readonly key: kms.IKey;
  /** Public API of the environment, where the two routes of the server go. */
  readonly api: apigw.HttpApi;
  readonly userPool: cognito.IUserPool;
  readonly bus: events.IEventBus;
  readonly identity: MemberMcpFunctions;
  readonly controls: lambda.IFunction;
  /** Services whose contracts the assistant has. */
  readonly services: readonly ServiceSides[];
  readonly version: string;
}

/** API Gateway gives up after 30 seconds; the server answers before that, with an error the AI client understands. */
const TIMEOUT_SECONDS = 29;

export class McpMembersStack extends Stack {
  constructor(scope: Construct, id: string, config: EnvConfig, props: McpMembersStackProps) {
    super(scope, id, props);
    const servicesApi = this.servicesApi(config, props);

    // Confirmations that wait and the calls of each person: all of it expires, the longest at the end of the day.
    const table = new dynamodb.TableV2(this, 'Table', {
      tableName: `mfp-${config.name}-mcp-membros`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      timeToLiveAttribute: 'ttl',
      billing: dynamodb.Billing.onDemand(),
      encryption: dynamodb.TableEncryptionV2.customerManagedKey(props.key),
      pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: config.data.pointInTimeRecovery },
      removalPolicy: RemovalPolicy.DESTROY,
    });

    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    const fn = serviceFunctions(this, `mfp-${config.name}-mcp-membros`, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      NODE_OPTIONS: '--enable-source-maps',
      ...pseudonym.variables,
    });
    const server = fn(
      'Server',
      mcpMembersDist(),
      'index.handler',
      {
        RESOURCE_URL: memberMcpUrl(config),
        API_BASE_URL: servicesApi.apiEndpoint,
        USER_POOL_ID: props.userPool.userPoolId,
        ...(props.memberMcp.testClientCallbacks ? { TEST_CLIENT_ID: ssm.StringParameter.valueForStringParameter(this, memberMcpTestClientParameter(config)) } : {}),
        TABLE_NAME: table.tableName,
        EVENT_BUS_NAME: props.bus.eventBusName,
        ACCESS_FUNCTION: props.identity.gate.functionName,
        TOKENS_FUNCTION: props.identity.token.functionName,
        CONTROLS_FUNCTION: props.controls.functionName,
      },
      TIMEOUT_SECONDS,
      1024,
    );
    pseudonym.grantRead(server);
    // The name and the return addresses a client registered with, for the person to see who asks (RN-IA-MCP-013).
    props.userPool.grant(server, 'cognito-idp:DescribeUserPoolClient');
    table.grant(server, 'dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem');
    props.key.grantEncryptDecrypt(server);
    server.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['lambda:InvokeFunction'], resources: [props.identity.gate, props.identity.token, props.controls].map(({ functionArn }) => functionArn) }),
    );
    server.addToRolePolicy(
      new iam.PolicyStatement({ actions: ['events:PutEvents'], resources: [props.bus.eventBusArn], conditions: { StringEquals: { 'events:source': MEMBER_MCP_SOURCE } } }),
    );

    // Anyone can register a client, and the pool takes 10,000 (ADR-0093): the ones that nobody uses leave.
    const cleanup = fn('ClientCleanup', mcpMembersDist(), 'cleanup.handler', { USER_POOL_ID: props.userPool.userPoolId, TABLE_NAME: table.tableName }, 900);
    table.grant(cleanup, 'dynamodb:GetItem');
    props.key.grantDecrypt(cleanup);
    props.userPool.grant(cleanup, 'cognito-idp:ListUserPoolClients', 'cognito-idp:DescribeUserPoolClient', 'cognito-idp:DeleteUserPoolClient');
    new events.Rule(this, 'ClientCleanupSchedule', {
      ruleName: `mfp-${config.name}-mcp-membros-client-cleanup`,
      schedule: events.Schedule.rate(Duration.hours(1)),
      targets: [new targets.LambdaFunction(cleanup, { retryAttempts: 0 })],
    });

    const integration = new HttpLambdaIntegration('ServerIntegration', server);
    // Created here and not by `api.addRoutes`, which would put them in the stack of the API and close a cycle.
    const route = (name: string, method: apigw.HttpMethod, path: string) =>
      new apigw.HttpRoute(this, name, { httpApi: props.api, routeKey: apigw.HttpRouteKey.with(path, method), integration });
    if (props.memberMcp.testClientCallbacks) new E2eReader(this, 'E2e', config);
    const [mcp, metadata] = MEMBER_MCP_PATHS;
    // GET and DELETE too: the server answers them with the 405 of the protocol.
    route('Mcp', apigw.HttpMethod.ANY, mcp);
    route('Metadata', apigw.HttpMethod.GET, metadata);
  }

  /** `mfp-<env>-mcp-api`: the routes of the services, for the token of this server and no other (RN-IA-MCP-003). */
  private servicesApi(config: EnvConfig, { identity, services }: McpMembersStackProps): apigw.HttpApi {
    const api = new apigw.HttpApi(this, 'ServicesApi', { apiName: `mfp-${config.name}-mcp-api` });
    const accessLogs = new logs.LogGroup(this, 'ServicesAccessLogs', {
      logGroupName: `/mfp/${config.name}/mcp-api/access`,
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

    const authorizer = new HttpLambdaAuthorizer('Members', identity.authorizer, {
      authorizerName: 'mcp-members',
      responseTypes: [HttpLambdaResponseType.SIMPLE],
      identitySource: ['$request.header.Authorization'],
      // Never kept: the answer is about one operation, and the cache would give it to the others of the same route.
      resultsCacheTtl: Duration.seconds(0),
    });
    for (const { slug, command, query } of services) {
      api.addRoutes({ path: `/api/${slug}/v1/commands/{name}`, methods: [apigw.HttpMethod.POST], integration: new HttpLambdaIntegration(`${slug}Command`, command), authorizer });
      api.addRoutes({ path: `/api/${slug}/v1/queries/{name}`, methods: [apigw.HttpMethod.GET], integration: new HttpLambdaIntegration(`${slug}Query`, query), authorizer });
    }
    return api;
  }
}
