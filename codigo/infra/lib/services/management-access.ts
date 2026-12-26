// What the functions of any service need to serve management operations (`Admin<Name>`) with `@mfp/admin-kit` (ADR-0061,
// ADR-0069): the routes on the management API, the variables the kit reads and the least access to the operators' pool, to
// the confirmations, to the count of calls and to the trail.
import type { Stack } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';
import { serviceDist } from '../paths.ts';
import type { PseudonymSecretAccess, ServiceFunctionFactory } from './cqrs-service.ts';

export interface ManagementResources {
  readonly key: kms.IKey;
  readonly userPool: cognito.IUserPool;
  readonly webClient: cognito.IUserPoolClient;
  readonly mcpClients: Readonly<Record<string, cognito.IUserPoolClient>>;
  readonly controlTable: dynamodb.ITableV2;
  readonly auditTable: dynamodb.ITableV2;
}

/** Given by `BackofficeStack`; an environment without the backoffice has none. */
export interface ManagementAccess extends ManagementResources {
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
}

/** Read by `operatorEnvironment` of `@mfp/admin-kit/aws`. */
export const managementVariables = (scope: Stack, { userPool, webClient, mcpClients, controlTable, auditTable }: ManagementResources): Record<string, string> => ({
  OPERATOR_POOL_ID: userPool.userPoolId,
  OPERATOR_CLIENTS: scope.toJsonString({
    [webClient.userPoolClientId]: 'web',
    ...Object.fromEntries(Object.values(mcpClients).map((client) => [client.userPoolClientId, 'mcp'])),
  }),
  BACKOFFICE_CONTROL_TABLE: controlTable.tableName,
  BACKOFFICE_AUDIT_TABLE: auditTable.tableName,
});

/** `side`: only the commands take two steps, so only they write, read and spend confirmations. Every call notes its connection. */
export const grantManagement = (fn: lambda.Function, side: 'command' | 'query', { key, userPool, controlTable, auditTable }: ManagementResources): void => {
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['cognito-idp:AdminGetUser', 'cognito-idp:AdminListGroupsForUser'], resources: [userPool.userPoolArn] }));
  // The trail is append-only: no function may change or delete a record, and only servico-backoffice reads it.
  // Only on the table: `grant` would add its indexes, which nobody writes.
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:PutItem'], resources: [auditTable.tableArn] }));
  // The calls (RN-BKO-API-006) and the open sessions (RN-BKO-MCP-007) of each operator, written by every function.
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:UpdateItem'], resources: [controlTable.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['CALLS#*', 'CONNECTIONS#*'] } } }));
  if (side === 'command') controlTable.grant(fn, 'dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem');
  key.grantEncryptDecrypt(fn);
};

/** Index of the trail by family or account (`DynamoAuditReader` of the kit). */
export const AUDIT_ABOUT_INDEX = 'about';

/** For a timeline: what was done to one family or account. The trail itself is read by servico-backoffice only. */
export const grantTrailAbout = (fn: lambda.Function, { auditTable }: ManagementResources): void => {
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:Query'], resources: [`${auditTable.tableArn}/index/${AUDIT_ABOUT_INDEX}`] }));
};

/** The functions a service has for its operators, and the exact operations of each side when it is not all of them. */
export interface ManagementFunctions {
  readonly command?: lambda.IFunction;
  readonly query?: lambda.IFunction;
  /** Without it the functions answer `{name}`; an exact route wins over `{name}`, so two pairs can share a slug. */
  readonly operations?: { readonly commands: ReadonlyArray<string>; readonly queries: ReadonlyArray<string> };
}

/** `/api/<slug>/v1/{commands,queries}/{name}` of the management API. */
export const managementRoutes = ({ api, authorizer }: ManagementAccess, slug: string, { command, query, operations }: ManagementFunctions): void => {
  const { commands, queries } = operations ?? { commands: ['{name}'], queries: ['{name}'] };
  const route = (side: string, name: string, method: apigw.HttpMethod, integration: HttpLambdaIntegration) =>
    api.addRoutes({ path: `/api/${slug}/v1/${side}/${name}`, methods: [method], integration, authorizer });
  const suffix = operations ? 'OperationIntegration' : 'Integration';
  if (command) {
    const integration = new HttpLambdaIntegration(`AdminCommand${suffix}`, command);
    for (const name of commands) route('commands', name, apigw.HttpMethod.POST, integration);
  }
  if (query) {
    const integration = new HttpLambdaIntegration(`AdminQuery${suffix}`, query);
    for (const name of queries) route('queries', name, apigw.HttpMethod.GET, integration);
  }
};

export interface ManagedService {
  readonly service: string;
  readonly slug: string;
  readonly writeTable: dynamodb.ITableV2;
  readonly readTable: dynamodb.ITableV2;
  readonly pseudonym: PseudonymSecretAccess;
  /** Memory of the queries, for a service that keeps more than its packaged files in it. */
  readonly queryMemorySize?: number | undefined;
  /** Whether the write table keeps a shared catalog (`CATALOG#`) that both sides read. */
  readonly catalog?: boolean;
}

/**
 * The management functions of a service over the data of the families: `dist/admin-command` and `dist/admin-query`, with the
 * routes. The commands are the families' own use cases (RN-BKO-API-003), so they write the records of a family, the outbox
 * and the idempotency keys, and nothing else of the write table.
 */
export const managementFunctions = (scope: Stack, fn: ServiceFunctionFactory, management: ManagementAccess, { service, slug, writeTable, readTable, pseudonym, catalog = false, queryMemorySize }: ManagedService): { readonly command: lambda.Function; readonly query: lambda.Function } => {
  const variables = { ...pseudonym.variables, ...managementVariables(scope, management) };
  const command = fn('AdminCommand', serviceDist(service, 'command-side', 'admin-command'), 'index.handler', { TABLE_NAME: writeTable.tableName, READ_TABLE_NAME: readTable.tableName, ...variables });
  const onPartitions = (actions: string[], table: dynamodb.ITableV2, partitions: string[]) =>
    command.addToRolePolicy(new iam.PolicyStatement({ actions, resources: [table.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': partitions } } }));
  onPartitions(['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:DeleteItem'], writeTable, ['FAMILY#*', 'IDEMP#*']);
  if (catalog) onPartitions(['dynamodb:GetItem'], writeTable, ['CATALOG#*']);
  // The directory of the family and the reveals of its members.
  onPartitions(['dynamodb:GetItem'], readTable, ['FAMILY#*']);

  const query = fn('AdminQuery', serviceDist(service, 'query-side', 'admin-query'), 'index.handler', { TABLE_NAME: readTable.tableName, ...(catalog ? { WRITE_TABLE_NAME: writeTable.tableName } : {}), ...variables }, undefined, queryMemorySize);
  readTable.grantReadData(query);
  // The base items and the operators' changes to them come from the shared catalog, as in the families' queries.
  if (catalog) query.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:BatchGetItem', 'dynamodb:Query'], resources: [writeTable.tableArn], conditions: { 'ForAllValues:StringLike': { 'dynamodb:LeadingKeys': ['CATALOG#*'] } } }));

  for (const [side, handler] of [['command', command], ['query', query]] as const) {
    pseudonym.grantRead(handler);
    grantManagement(handler, side, management);
  }
  managementRoutes(management, slug, { command, query });
  return { command, query };
};
