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
  readonly controlTable: dynamodb.ITableV2;
  readonly auditTable: dynamodb.ITableV2;
}

/** Given by `BackofficeStack`; an environment without the backoffice has none. */
export interface ManagementAccess extends ManagementResources {
  readonly api: apigw.HttpApi;
  readonly authorizer: HttpJwtAuthorizer;
}

/** Read by `operatorEnvironment` of `@mfp/admin-kit/aws`. */
export const managementVariables = (scope: Stack, { userPool, webClient, controlTable, auditTable }: ManagementResources): Record<string, string> => ({
  OPERATOR_POOL_ID: userPool.userPoolId,
  OPERATOR_CLIENTS: scope.toJsonString({ [webClient.userPoolClientId]: 'web' }),
  BACKOFFICE_CONTROL_TABLE: controlTable.tableName,
  BACKOFFICE_AUDIT_TABLE: auditTable.tableName,
});

/** `side`: only the commands take two steps, so only they write and spend confirmations. */
export const grantManagement = (fn: lambda.Function, side: 'command' | 'query', { key, userPool, controlTable, auditTable }: ManagementResources): void => {
  fn.addToRolePolicy(new iam.PolicyStatement({ actions: ['cognito-idp:AdminGetUser', 'cognito-idp:AdminListGroupsForUser'], resources: [userPool.userPoolArn] }));
  // The trail is append-only: no function may read, change or delete a record.
  auditTable.grant(fn, 'dynamodb:PutItem');
  if (side === 'command') controlTable.grant(fn, 'dynamodb:PutItem', 'dynamodb:DeleteItem');
  key.grantEncryptDecrypt(fn);
};

/** The operations of a function that shares its slug with others: each one gets a route of its own, which wins over `{name}`. */
export interface ManagementOperations {
  readonly commands: readonly string[];
  readonly queries: readonly string[];
}

/**
 * `/api/<slug>/v1/{commands,queries}/{name}` of the management API, for the functions a service has for its operators.
 * With `operations`, one exact route for each of them instead, so two pairs of functions can serve the same slug.
 */
export const managementRoutes = (
  { api, authorizer }: ManagementAccess,
  slug: string,
  { command, query }: { readonly command?: lambda.IFunction; readonly query?: lambda.IFunction },
  operations?: ManagementOperations,
): void => {
  const add = (side: 'commands' | 'queries', method: apigw.HttpMethod, id: string, fn: lambda.IFunction) => {
    // One integration per function: the name tells apart the pairs that share a slug.
    const integration = new HttpLambdaIntegration(operations ? `${fn.node.id}Integration` : id, fn);
    for (const name of operations?.[side] ?? ['{name}']) api.addRoutes({ path: `/api/${slug}/v1/${side}/${name}`, methods: [method], integration, authorizer });
  };
  if (command) add('commands', apigw.HttpMethod.POST, 'AdminCommandIntegration', command);
  if (query) add('queries', apigw.HttpMethod.GET, 'AdminQueryIntegration', query);
};
