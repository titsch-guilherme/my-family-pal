import { buildProblem, sendProblem, type ServiceApp } from '@mfp/service-kit';
import { DomainError, UnauthorizedError } from '@mfp/service-kit/errors';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Connection, MemberAuthenticator } from '../../../ports/member-authenticator.ts';
import type { McpExchange, createMembersMcp } from './mcp-server.ts';

declare module 'fastify' {
  interface FastifyRequest {
    connection: Connection | undefined;
  }
}

export interface ResourceInfo {
  /** Public address of the server, exactly as the person types it in the client (`https://my-family-pal.com/mcp`). */
  readonly url: string;
  /** Issuer of the families’ pool. */
  readonly issuer: string;
  readonly scope: string;
}

const SIGN_IN = 'Sign in to My Family Pal to use this server.';
const METADATA_PATH = '/.well-known/oauth-protected-resource';

/** Headers of the MCP transport. The token and the cookies stay out: the SDK has nothing to do with them. */
const PASSED_HEADERS = /^(accept|content-type|last-event-id|mcp-.+)$/;

const framesOf = (error: unknown): string[] => (error instanceof Error ? (error.stack ?? '').split('\n').filter((line) => /^\s+at /.test(line)).slice(0, 6).map((line) => line.trim()) : []);

const webRequest = (request: FastifyRequest, url: string): Request => {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) if (PASSED_HEADERS.test(name) && value !== undefined) headers.set(name, String(value));
  const hasBody = typeof request.body === 'string';
  return new Request(url, { method: request.method, headers, ...(hasBody ? { body: request.body as string } : {}) });
};

export const registerMcpRoutes = (app: ServiceApp, { resource, authenticator, mcp }: { resource: ResourceInfo; authenticator: MemberAuthenticator; mcp: ReturnType<typeof createMembersMcp> }): void => {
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
      resource_name: 'My Family Pal',
    }),
  );

  app.decorateRequest('connection', undefined);
  // The SDK reads the JSON-RPC message itself and answers a malformed one in the protocol's own way.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_request, body, done) => done(null, body));

  app.route({
    method: ['GET', 'POST', 'DELETE'],
    url: pathname,
    // Before the body is read.
    onRequest: async (request, reply) => {
      request.operation = 'mcp';
      // MCP clients are programs. A page of another site in the browser of the person is not one (DNS rebinding).
      if (request.headers.origin !== undefined && request.headers.origin !== origin) throw new DomainError('origin_not_allowed', 'Origin not allowed.', 403);
      try {
        request.connection = await authenticator.authenticate(request.headers.authorization);
      } catch (error) {
        if (error instanceof DomainError && error.status === 401) return challenge(request, reply, error instanceof UnauthorizedError ? undefined : error);
        throw error;
      }
      request.log = request.log.child({ actor_hash: app.mfp.pseudonymize(request.connection.personId), channel: 'mcp' });
    },
    handler: async (request, reply) => {
      const connection = request.connection as Connection;
      const exchange: McpExchange = {
        connection,
        correlationId: request.ctx.correlationId,
        traceparent: request.ctx.traceparent,
        signInRequired: false,
        observe: (tool, outcome, code) => {
          request.log.info({ operation: tool, outcome, ...(code ? { error_code: code } : {}) }, 'tool called');
          app.mfp.metrics.count('ToolCall', { tool, outcome, ...(code ? { reason: code } : {}) });
        },
        // Where it was, and not what it said: the message may carry data of the family.
        fail: (tool, error) => request.log.error({ operation: tool, error_type: (error as Error | undefined)?.name, at: framesOf(error) }, 'tool failed'),
      };
      const response = await mcp.fetch(webRequest(request, resource.url), {
        // The SDK has nothing to do with the token, which goes no further than its validation.
        authInfo: { token: '', clientId: connection.clientName, scopes: [resource.scope], extra: { exchange } },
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
