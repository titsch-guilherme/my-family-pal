// `mfp-<env>-svc-agente`: the assistant on Lambda behind an API Gateway REST API with response streaming, plan B of ADR-0007
// (the HTTP API of the other services cannot stream). The web-app calls it at its own origin while CloudFront is blocked:
// the stage is called `agent`, so the paths are the public ones (`/agent/v1/...`).
import { CfnOutput, Duration, Stack, type StackProps } from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import type * as events from 'aws-cdk-lib/aws-events';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import type * as s3 from 'aws-cdk-lib/aws-s3';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import type { Construct } from 'constructs';
import type { EnvConfig } from '../../envs/_schema.ts';
import { type AlarmTarget, alarm } from '../observability/alarms.ts';
import { agentDist } from '../paths.ts';
import { retainInProd } from '../removal.ts';
import { BY_MONTH, BY_UPDATED_AT, SERVICE } from './agente-data-stack.ts';
import { assistantDashboard } from './assistant-dashboard.ts';
import { assistantModel } from './assistant-model.ts';
import { accountErasure, dataExport, eventReaction, pseudonymSecretAccess, serviceFunctions } from './cqrs-service.ts';
import { grantManagement, managementRoutes, managementVariables, type ManagementAccess } from './management-access.ts';

export interface AgenteStackProps extends StackProps {
  readonly key: kms.IKey;
  readonly table: dynamodb.ITableV2;
  readonly sharedTable: dynamodb.ITableV2;
  readonly photos: s3.IBucket;
  readonly userPool: cognito.IUserPool;
  readonly clients: readonly cognito.IUserPoolClient[];
  /** Origin of the CQRS services, the only one that gets the person's token. */
  readonly apiBaseUrl: string;
  readonly bus: events.IEventBus;
  readonly alarms: AlarmTarget;
  /** Where the copies of the data of a person go; an environment without the backoffice makes none. */
  readonly exports?: s3.IBucket | undefined;
  readonly version: string;
  readonly settings: NonNullable<EnvConfig['assistant']>;
  /** `undefined`: an environment without the backoffice. */
  readonly management: ManagementAccess | undefined;
}

/** Scope the pre token generation trigger adds to the tokens of the apps (ADR-0015). */
const SCOPE = 'mfp-agent/chat';
/** The team may let a request take up to 120 s (RN-BKO-USOIA-007); the rest is for the start of the function and for storing the end. */
const TIMEOUT_SECONDS = 150;

const WRITE = ['PutItem', 'UpdateItem', 'DeleteItem', 'BatchWriteItem'].map((action) => `dynamodb:${action}`);

/** Id of the assistant's API, read by the web origin at deploy time. */
export const agentApiParameter = (env: string): string => `/mfp/${env}/agent/api-id`;

/** Source of the events of the MCP server of the members. */
export const MEMBER_MCP_SOURCE = 'mfp/mcp-membros';

export class AgenteStack extends Stack {
  /** What the team set, for the MCP server of the members; only where it is published. */
  readonly mcpControls: lambda.IFunction | undefined;

  constructor(scope: Construct, id: string, config: EnvConfig, props: AgenteStackProps) {
    super(scope, id, props);
    const pseudonym = pseudonymSecretAccess(this, config, props.key);
    const prefix = `mfp-${config.name}-${SERVICE}`;
    const fn = serviceFunctions(this, prefix, config, {
      SERVICE_ENV: config.name,
      SERVICE_VERSION: props.version,
      STORE: 'dynamodb',
      NODE_OPTIONS: '--enable-source-maps',
    });
    const chat = fn(
      'Chat',
      agentDist(),
      'index.handler',
      {
        TABLE_NAME: props.table.tableName,
        SHARED_TABLE_NAME: props.sharedTable.tableName,
        PHOTO_BUCKET: props.photos.bucketName,
        ...(config.assistant?.dependentPhotos ? { DEPENDENT_PHOTOS: 'true' } : {}),
        API_BASE_URL: props.apiBaseUrl,
        COGNITO_USER_POOL_ID: props.userPool.userPoolId,
        COGNITO_CLIENT_IDS: props.clients.map((client) => client.userPoolClientId).join(','),
        REQUIRED_SCOPE: SCOPE,
        ALLOWED_ORIGINS: config.api.corsOrigins.join(','),
        ...pseudonym.variables,
      },
      TIMEOUT_SECONDS,
    );
    chat.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['GetItem', 'PutItem', 'UpdateItem', 'DeleteItem', 'BatchWriteItem', 'ConditionCheckItem', 'Query'].map((action) => `dynamodb:${action}`),
        resources: [props.table.tableArn, `${props.table.tableArn}/index/${BY_UPDATED_AT}`],
      }),
    );
    // The settings are of the team: whatever the model is told, the chat has no way to change them (RN-BKO-USOIA-002).
    chat.addToRolePolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.DENY,
        actions: WRITE,
        resources: [props.table.tableArn],
        conditions: { 'ForAnyValue:StringLike': { 'dynamodb:LeadingKeys': ['SETTINGS*'] } },
      }),
    );
    // Puts there what the person sends, and takes it away. What is in it cannot be read: only which copies there are, to delete.
    const findCopies = new iam.PolicyStatement({
      actions: ['dynamodb:Query'],
      resources: [props.sharedTable.tableArn],
      conditions: {
        'ForAllValues:StringEquals': { 'dynamodb:Attributes': ['PK', 'SK', 'conversationId'] },
        // The list above says nothing of a request that names no attribute, which gets all of them.
        StringEquals: { 'dynamodb:Select': 'SPECIFIC_ATTRIBUTES' },
      },
    });
    chat.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['PutItem', 'DeleteItem', 'BatchWriteItem'].map((action) => `dynamodb:${action}`),
        resources: [props.sharedTable.tableArn],
        // Otherwise a write could ask for the copy it replaces or deletes.
        conditions: { StringEqualsIfExists: { 'dynamodb:ReturnValues': 'NONE' } },
      }),
    );
    chat.addToRolePolicy(findCopies);
    chat.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject', 's3:GetObject', 's3:DeleteObject'], resources: [props.photos.arnForObjects('photos/*')] }));
    // Without it, a photo that is not there is answered as one it may not read.
    chat.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:ListBucket'], resources: [props.photos.bucketArn] }));
    props.key.grantEncryptDecrypt(chat);
    pseudonym.grantRead(chat);
    if (props.settings.model) {
      assistantModel(this, prefix, props.settings.model, chat);
      assistantDashboard(this, `mfp-${config.name}-assistente`, chat.logGroup, props.settings.model.id);
    }

    // A proposal is saved by several commands: when one fails and the ones before it cannot be undone, part of it stays
    // in the family's data, and only someone of the team can put it right (ADR-0054 §5).
    const notUndone = new logs.MetricFilter(this, 'ProposalNotUndone', {
      logGroup: chat.logGroup,
      filterPattern: logs.FilterPattern.stringValue('$.event', '=', 'proposal.not_undone'),
      metricNamespace: 'MyFamilyPal/api-agente',
      metricName: 'ProposalNotUndone',
    });
    alarm(this, props.alarms, 'ProposalNotUndoneAlarm', 'high', 'Assistant: a proposal was saved only in part, and what was saved could not be undone.', {
      alarmName: 'assistant-proposal-not-undone',
      metric: notUndone.metric({ period: Duration.minutes(5), statistic: 'Sum' }),
      threshold: 0,
      evaluationPeriods: 1,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
    });

    // A deleted account takes its conversations along (RN-IDF-AUTH-010, RN-IA-CONVERSA-010).
    const erasure = fn('AccountErasure', agentDist('account-erasure'), 'index.handler', { TABLE_NAME: props.table.tableName, SHARED_TABLE_NAME: props.sharedTable.tableName, ...pseudonym.variables }, 30);
    erasure.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:Query', 'dynamodb:BatchWriteItem'], resources: [props.table.tableArn] }));
    erasure.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:BatchWriteItem'], resources: [props.sharedTable.tableArn] }));
    erasure.addToRolePolicy(findCopies);
    // The name of a deleted family leaves the use of its months.
    erasure.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:UpdateItem'], resources: [props.table.tableArn] }));
    props.key.grantEncryptDecrypt(erasure);
    pseudonym.grantRead(erasure);
    accountErasure(this, prefix, erasure, { bus: props.bus, alarms: props.alarms, service: SERVICE, alsoOf: ['mfp.family.FamilyDeleted.'] });

    if (config.auth.memberMcp) {
      // What an AI client did goes to the same log as what the assistant did (RF-IA-MCP-006).
      const actionsOf = fn('McpActions', agentDist('mcp-actions'), 'index.handler', { TABLE_NAME: props.table.tableName, ...pseudonym.variables }, 30);
      actionsOf.addToRolePolicy(
        new iam.PolicyStatement({ actions: ['dynamodb:PutItem'], resources: [props.table.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['USER#*#ACTIONS', 'FAMILY#*#ACTIONS', 'USER#*#LOOKUPS', 'FAMILY#*#LOOKUPS'] } } }),
      );
      props.key.grantEncryptDecrypt(actionsOf);
      pseudonym.grantRead(actionsOf);
      eventReaction(this, prefix, actionsOf, { bus: props.bus, alarms: props.alarms, service: SERVICE, id: 'McpActions', name: 'mcp-actions', rule: 'McpActionRecorded', source: MEMBER_MCP_SOURCE, events: ['mfp.mcp.MemberActionRecorded.'] });

      const controls = fn('McpControls', agentDist('mcp-controls'), 'index.handler', { TABLE_NAME: props.table.tableName });
      controls.addToRolePolicy(
        new iam.PolicyStatement({ actions: ['dynamodb:GetItem'], resources: [props.table.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['SETTINGS*'] } } }),
      );
      props.key.grantDecrypt(controls);
      this.mcpControls = controls;
    }

    if (props.management) {
      // The operators' side (ADR-0061): other functions, other login, and only the counts and the settings of the table.
      const { management, table } = props;
      const reading = (keys: string[]) => ({ 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': keys } });
      const variables = { TABLE_NAME: table.tableName, ...managementVariables(this, management), ...pseudonym.variables };
      const admin = (side: 'command' | 'query', name: string): lambda.Function => {
        const target = fn(name, agentDist(side === 'command' ? 'admin-commands' : 'admin-queries'), 'index.handler', variables);
        target.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:Query'], resources: [`${table.tableArn}/index/${BY_MONTH}`] }));
        target.addToRolePolicy(
          new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:Query'], resources: [table.tableArn], conditions: reading(['SETTINGS*', 'USAGE#CUTS', 'USAGE#SIGNALS', ...(side === 'command' ? ['IDEMPOTENCY#*'] : [])]) }),
        );
        if (side === 'command') target.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:PutItem', 'dynamodb:DeleteItem'], resources: [table.tableArn], conditions: reading(['SETTINGS*', 'IDEMPOTENCY#*']) }));
        grantManagement(target, side, management);
        pseudonym.grantRead(target);
        return target;
      };
      managementRoutes(management, 'agent', { command: admin('command', 'AdminCommand'), query: admin('query', 'AdminQuery') });
    }

    if (props.exports) {
      const personalData = fn('DataExport', agentDist('data-export'), 'index.handler', { TABLE_NAME: props.table.tableName, SHARED_TABLE_NAME: props.sharedTable.tableName, ...pseudonym.variables }, 60);
      dataExport(this, prefix, personalData, { bus: props.bus, alarms: props.alarms, service: SERVICE, exports: props.exports, key: props.key, tables: [props.table.tableArn, `${props.table.tableArn}/index/${BY_UPDATED_AT}`], pseudonym });
    }

    const accessLogs = new logs.LogGroup(this, 'AccessLogs', {
      logGroupName: `/mfp/${config.name}/agent/access`,
      retention: config.observability.logRetentionDays,
      removalPolicy: retainInProd(config),
    });
    const api = new apigateway.RestApi(this, 'Api', {
      restApiName: `mfp-${config.name}-agent`,
      endpointConfiguration: { types: [apigateway.EndpointType.REGIONAL] },
      // Account-wide role API Gateway needs to write the access logs of any REST API.
      cloudWatchRole: true,
      deployOptions: {
        stageName: 'agent',
        tracingEnabled: true,
        throttlingRateLimit: props.settings.throttle.rate,
        throttlingBurstLimit: props.settings.throttle.burst,
        accessLogDestination: new apigateway.LogGroupLogDestination(accessLogs),
        // No body, token or query string: conversations never reach a log.
        accessLogFormat: apigateway.AccessLogFormat.custom(
          JSON.stringify({
            requestId: '$context.requestId',
            route: '$context.httpMethod $context.resourcePath',
            status: '$context.status',
            latencyMs: '$context.responseLatency',
            integrationRequestId: '$context.integration.requestId',
            integrationLatencyMs: '$context.integrationLatency',
            integrationError: '$context.integrationErrorMessage',
            authorizerError: '$context.authorizer.error',
          }),
        ),
      },
      defaultCorsPreflightOptions: {
        allowOrigins: [...config.api.corsOrigins],
        allowMethods: ['GET', 'POST', 'OPTIONS'],
        allowHeaders: ['authorization', 'content-type', 'idempotency-key', 'x-correlation-id', 'traceparent', 'x-time-zone'],
        maxAge: Duration.hours(1),
      },
    });
    // What the gateway itself refuses (no session, throttling) must be readable by the web-app too.
    for (const [name, type] of [['Refused', apigateway.ResponseType.DEFAULT_4XX], ['Failed', apigateway.ResponseType.DEFAULT_5XX]] as const) {
      api.addGatewayResponse(name, { type, responseHeaders: { 'access-control-allow-origin': 'method.request.header.origin', vary: "'Origin'" } });
    }

    const authorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'Cognito', { cognitoUserPools: [props.userPool] });
    const integration = new apigateway.LambdaIntegration(chat, {
      responseTransferMode: apigateway.ResponseTransferMode.STREAM,
      timeout: Duration.seconds(TIMEOUT_SECONDS),
      allowTestInvoke: false,
    });
    const secured = { authorizer, authorizationType: apigateway.AuthorizationType.COGNITO, authorizationScopes: [SCOPE] };
    const v1 = api.root.addResource('v1');
    v1.addResource('queries').addResource('{name}').addMethod('GET', integration, secured);
    v1.addResource('commands').addResource('{name}').addMethod('POST', integration, secured);

    new ssm.StringParameter(this, 'ApiIdParameter', { parameterName: agentApiParameter(config.name), stringValue: api.restApiId });
    new CfnOutput(this, 'ApiUrl', { value: api.url });
  }
}
