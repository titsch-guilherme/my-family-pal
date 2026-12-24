import { Headers } from '@mfp/contracts';
import { NotFoundError, ValidationError, commandResponse, type JsonSchema, type ServiceApp } from '@mfp/service-kit';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Authenticator } from '../../../ports/authenticator.ts';
import type { Caller } from '../../../ports/caller.ts';
import { eventStream } from './event-stream.ts';
import type { Operation } from './operations.ts';
import { platformOf } from './platform.ts';
import { timeZoneOf } from './time-zone.ts';

const IDEMPOTENCY_KEY_FORMAT = /^[A-Za-z0-9._:-]{8,128}$/;

/** The edge sends `/agent/v1/...`; the local edge and AgentCore strip `/agent`. */
const PREFIXES = ['/agent/v1', '/v1'] as const;

const INVOCATION_SCHEMA: JsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['action'],
  properties: {
    action: { type: 'string', minLength: 1, maxLength: 64 },
    input: { type: 'object' },
    idempotencyKey: { type: 'string', maxLength: 128 },
  },
};

interface Invocation {
  readonly action: string;
  readonly input?: Record<string, unknown>;
  readonly idempotencyKey?: string;
}

/** Same 400 as the route schemas: the error handler of the kit reads `validation`. */
const validated = (request: FastifyRequest, operation: Operation, input: unknown): never => {
  const validate = request.compileValidationSchema(operation.inputSchema as Record<string, unknown>);
  if (!validate(input)) {
    throw Object.assign(new Error('validation failed'), {
      statusCode: 400,
      validation: validate.errors ?? [],
      validationContext: operation.kind === 'query' ? 'querystring' : 'body',
    });
  }
  return input as never;
};

const requireKey = (key: unknown): string => {
  if (typeof key !== 'string' || !IDEMPOTENCY_KEY_FORMAT.test(key)) {
    throw new ValidationError('Commands need an Idempotency-Key (UUID/ULID, 8 to 128 characters).', [
      { pointer: `header:${Headers.idempotencyKey}`, detail: 'missing or invalid' },
    ]);
  }
  return key;
};

export interface RouteOptions {
  readonly authenticator: Authenticator;
  readonly operations: readonly Operation[];
}

/**
 * HTTP input adapter: one route per contract, plus the AgentCore contract (`GET /ping`, `POST /invocations`, which
 * routes by `action`; ADR-0007). Every route except `/ping` and `/health` validates the token before reading the input.
 */
export const registerRoutes = (app: ServiceApp, { authenticator, operations }: RouteOptions): void => {
  const callers = new WeakMap<FastifyRequest, Caller>();

  const authenticate = async (request: FastifyRequest): Promise<void> => {
    const user = await authenticator.authenticate(request.headers);
    request.log = request.log.child({ actor_hash: app.mfp.pseudonymize(user.userId) });
    callers.set(request, {
      userId: user.userId,
      timeZone: timeZoneOf(request.headers['x-time-zone']),
      platform: platformOf(request.headers['x-client-platform']),
      downstreamToken: () => user.accessToken,
      correlationId: request.ctx.correlationId,
      traceparent: request.ctx.traceparent,
    });
  };

  const execute = async (request: FastifyRequest, reply: FastifyReply, operation: Operation, rawInput: unknown, rawKey: unknown): Promise<unknown> => {
    const caller = callers.get(request);
    if (!caller) throw new Error('Route without authentication hook.');
    // These commands are idempotent by nature, or by `clientMessageId`: the key is required by the contract and echoed,
    // not stored.
    const key = operation.kind === 'query' ? undefined : requireKey(rawKey);
    const input = validated(request, operation, rawInput ?? {});
    if (operation.kind === 'stream') return eventStream(reply, await operation.open(caller, input));
    const result = await operation.run(caller, input, {
      alert: (event, fields) => request.log.error({ event, ...fields }, event),
      rating: (event, fields) => request.log.info({ event, ...fields }, event),
    });
    return key === undefined ? result : commandResponse(key, { result });
  };

  app.get('/ping', (_request, reply) => reply.send({ status: 'Healthy' }));

  for (const operation of operations) {
    const isQuery = operation.kind === 'query';
    for (const prefix of PREFIXES) {
      app.route({
        method: isQuery ? 'GET' : 'POST',
        url: `${prefix}/${isQuery ? 'queries' : 'commands'}/${operation.name}`,
        onRequest: async (request) => {
          request.operation = operation.name;
          await authenticate(request);
        },
        handler: (request, reply) => execute(request, reply, operation, isQuery ? request.query : request.body, request.headers[Headers.idempotencyKey]),
      });
    }
  }

  const byName = new Map(operations.map((operation) => [operation.name, operation]));
  app.route({
    method: 'POST',
    url: '/invocations',
    schema: { body: INVOCATION_SCHEMA },
    onRequest: async (request) => {
      request.operation = 'invocations';
      await authenticate(request);
    },
    handler: (request, reply) => {
      const { action, input, idempotencyKey } = request.body as Invocation;
      const operation = byName.get(action);
      if (!operation) throw new NotFoundError('Unknown action.', 'unknown-action');
      request.operation = operation.name;
      return execute(request, reply, operation, input, request.headers[Headers.idempotencyKey] ?? idempotencyKey);
    },
  });
};
