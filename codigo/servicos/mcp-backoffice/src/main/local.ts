import { UnauthorizedError } from '@mfp/service-kit/errors';
import { assertLocalEnv } from '@mfp/service-kit/local';
import { ManagementApiClient } from '../adapters/outbound/http/management-api-client.ts';
import type { OperatorAuthenticator } from '../ports/operator-authenticator.ts';
import type { AppParts } from './app.ts';
import type { Config } from './config.ts';

/** Token of a local run: the id of an operator of the local management API, such as `Bearer rafa`. */
const readToken = (authorization: string | undefined): string => {
  const operatorId = /^Bearer (\w+)$/.exec(authorization ?? '')?.[1];
  if (!operatorId) throw new UnauthorizedError();
  return operatorId;
};

/** The local management API reads the claims from a header, because there is no authorizer in front of it. */
const localFetch =
  (clientId: string): typeof fetch =>
  (input, init) => {
    const headers = new Headers(init?.headers);
    const operatorId = readToken(headers.get('authorization') ?? undefined);
    headers.set('x-dev-operator-claims', JSON.stringify({ sub: operatorId, client_id: clientId, auth_time: Math.floor(Date.now() / 1000), amr: '[swk]', token_use: 'access', origin_jti: `${operatorId}-mcp` }));
    return fetch(input, { ...init, headers });
  };

/** Local composition (ADR-0067): `server.ts` and the tests. The Lambda entry point never imports this file. */
export const createLocalParts = (config: Config): AppParts => {
  assertLocalEnv(config.env);
  const clientId = config.clientIds[0] as string;
  const authenticator: OperatorAuthenticator = {
    authenticate: async (authorization) => {
      const operatorId = readToken(authorization);
      return { id: operatorId, clientId, accessToken: operatorId };
    },
  };
  return { authenticator, api: new ManagementApiClient(config.apiBaseUrl, localFetch(clientId)) };
};
