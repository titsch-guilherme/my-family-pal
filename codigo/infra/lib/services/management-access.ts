// What the functions of any service need to serve management operations (`Admin<Name>`) with `@mfp/admin-kit` (ADR-0061,
// ADR-0069): the routes on the management API, the variables the kit reads and the least access to the operators' pool, to
// the confirmations and to the trail.
import type { Stack } from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigatewayv2';
import type { HttpJwtAuthorizer } from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import { HttpLambdaIntegration } from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import type * as cognito from 'aws-cdk-lib/aws-cognito';
import type * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import type * as kms from 'aws-cdk-lib/aws-kms';
import type * as lambda from 'aws-cdk-lib/aws-lambda';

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
  auditTable.grant(fn, 'dynamodb:PutItem');
  controlTable.grant(fn, 'dynamodb:UpdateItem');
  if (side === 'command') controlTable.grant(fn, 'dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:DeleteItem');
  key.grantEncryptDecrypt(fn);
};

/** `/api/<slug>/v1/{commands,queries}/{name}` of the management API, for the functions a service has for its operators. */
export const managementRoutes = ({ api, authorizer }: ManagementAccess, slug: string, { command, query }: { readonly command?: lambda.IFunction; readonly query?: lambda.IFunction }): void => {
  if (command) {
    api.addRoutes({ path: `/api/${slug}/v1/commands/{name}`, methods: [apigw.HttpMethod.POST], integration: new HttpLambdaIntegration('AdminCommandIntegration', command), authorizer });
  }
  if (query) {
    api.addRoutes({ path: `/api/${slug}/v1/queries/{name}`, methods: [apigw.HttpMethod.GET], integration: new HttpLambdaIntegration('AdminQueryIntegration', query), authorizer });
  }
};
