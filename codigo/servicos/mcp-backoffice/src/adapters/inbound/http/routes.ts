import { buildProblem, sendProblem, type ServiceApp } from '@mfp/service-kit';
import { DomainError, UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Operator, OperatorAuthenticator } from '../../../ports/operator-authenticator.ts';
import type { McpExchange, createBackofficeMcp } from './mcp-server.ts';

declare module 'fastify' {
  interface FastifyRequest {
    operator: Operator | undefined;
  }
}

export interface ResourceInfo {
  /** Public address of the server, exactly as the operator types it in the client (`https://admin.…/mcp`). */
  readonly url: string;
  /** Issuer of the operators' pool. */
  readonly issuer: string;
  readonly scope: string;
}

const SIGN_IN = 'Entre com o login do backoffice para usar este servidor.';
const METADATA_PATH = '/.well-known/oauth-protected-resource';

/** Headers of the MCP transport. The token and the cookies stay out: the SDK has nothing to do with them. */
const PASSED_HEADERS = /^(accept|content-type|last-event-id|mcp-.+)$/;

const webRequest = (request: FastifyRequest, url: string): Request => {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) if (PASSED_HEADERS.test(name) && value !== undefined) headers.set(name, String(value));
  const hasBody = typeof request.body === 'string';
  return new Request(url, { method: request.method, headers, ...(hasBody ? { body: request.body as string } : {}) });
};

export const registerMcpRoutes = (app: ServiceApp, { resource, authenticator, mcp }: { resource: ResourceInfo; authenticator: OperatorAuthenticator; mcp: ReturnType<typeof createBackofficeMcp> }): void => {
  const { origin, pathname } = new URL(resource.url);
  const metadataPath = `${METADATA_PATH}${pathname}`;

  /** RFC 9728: tells the client where the metadata is, and so where to sign in. */
  const challenge = (request: FastifyRequest, reply: FastifyReply, refusal: DomainError = new UnauthorizedError(SIGN_IN)): FastifyReply => {
    const invalid = request.headers.authorization ? ', error="invalid_token"' : '';
    void reply.header('www-authenticate', `Bearer resource_metadata="${origin}${metadataPath}", scope="${resource.scope}"${invalid}`);
    request.errorCode = refusal.code;
    return sendProblem(reply, buildProblem(request, 401, refusal.code, refusal.message));
  };

  app.get(metadataPath, (_request, reply) =>
    reply.header('cache-control', 'public, max-age=300').send({
      resource: resource.url,
      authorization_servers: [resource.issuer],
      scopes_supported: [resource.scope],
      bearer_methods_supported: ['header'],
      resource_name: 'My Family Pal Backoffice',
    }),
  );

  app.decorateRequest('operator', undefined);
  // The SDK reads the JSON-RPC message itself and answers a malformed one in the protocol's own way.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_request, body, done) => done(null, body));

  app.route({
    method: ['GET', 'POST', 'DELETE'],
    url: pathname,
    // Before the body is read.
    onRequest: async (request, reply) => {
      request.operation = 'mcp';
      // MCP clients are programs. A page of another site in the operator's browser is not one (DNS rebinding).
      if (request.headers.origin !== undefined && request.headers.origin !== origin) throw new DomainError('origin_not_allowed', 'Origem não autorizada.', 403);
      try {
        request.operator = await authenticator.authenticate(request.headers.authorization);
      } catch (error) {
        if (error instanceof DomainError && error.status === 401) return challenge(request, reply, error instanceof UnauthorizedError ? undefined : error);
        throw error;
      }
      request.log = request.log.child({ actor_hash: app.mfp.pseudonymize(request.operator.id), channel: 'mcp' });
    },
    handler: async (request, reply) => {
      const operator = request.operator as Operator;
      const exchange: McpExchange = {
        operator,
        correlationId: request.ctx.correlationId,
        traceparent: request.ctx.traceparent,
        signInRequired: false,
        observe: (tool, outcome, code) => {
          request.log.info({ operation: tool, outcome, ...(code ? { error_code: code } : {}) }, 'tool called');
          app.mfp.metrics.count('ToolCall', { tool, outcome, ...(code ? { reason: code } : {}) });
        },
      };
      const response = await mcp.fetch(webRequest(request, resource.url), {
        authInfo: { token: operator.accessToken, clientId: operator.clientId, scopes: [resource.scope], extra: { exchange } },
      });
      const text = await response.text();
      if (exchange.signInRequired) return challenge(request, reply);
      void reply.status(response.status).header('cache-control', 'no-store');
      for (const name of ['content-type', 'allow', 'mcp-protocol-version']) {
        const value = response.headers.get(name);
        if (value !== null) void reply.header(name, value);
      }
      return reply.send(text);
    },
  });
};
