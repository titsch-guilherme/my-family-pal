import { UnauthorizedError } from '@mfp/service-kit/errors';
import { assertLocalEnv } from '@mfp/service-kit/local';
import { ManagementApiClient } from '../adapters/outbound/http/management-api-client.ts';
import type { OperatorRole } from '../domain/contract.ts';
import type { OperatorAuthenticator } from '../ports/operator-authenticator.ts';
import type { AppParts } from './app.ts';
import type { Config } from './config.ts';

interface LocalToken {
  readonly operatorId: string;
  readonly roles: readonly OperatorRole[];
}

/** Token of a local run: `Bearer <operatorId>:<role>,<role>`, such as `rafa:platform-admin`. */
const readToken = (authorization: string | undefined): LocalToken => {
  const [, operatorId, roles = ''] = /^Bearer (\w+):([\w,-]+)$/.exec(authorization ?? '') ?? [];
  if (!operatorId) throw new UnauthorizedError();
  return { operatorId, roles: roles.split(',') as OperatorRole[] };
};

/** The local management API reads the claims from a header, because there is no authorizer in front of it. */
const localFetch =
  (clientId: string): typeof fetch =>
  (input, init) => {
    const headers = new Headers(init?.headers);
    const { operatorId } = readToken(headers.get('authorization') ?? undefined);
    headers.set('x-dev-operator-claims', JSON.stringify({ sub: operatorId, client_id: clientId, auth_time: Math.floor(Date.now() / 1000), token_use: 'access', origin_jti: `${operatorId}-mcp` }));
    return fetch(input, { ...init, headers });
  };

/** Local composition (ADR-0067): `server.ts` and the tests. The Lambda entry point never imports this file. */
export const createLocalParts = (config: Config): AppParts => {
  assertLocalEnv(config.env);
  const clientId = config.clientIds[0] as string;
  const authenticator: OperatorAuthenticator = {
    authenticate: async (authorization) => {
      const { operatorId, roles } = readToken(authorization);
      return { id: operatorId, clientId, roles, accessToken: `${operatorId}:${roles.join(',')}` };
    },
  };
  return { authenticator, api: new ManagementApiClient(config.apiBaseUrl, localFetch(clientId)) };
};
