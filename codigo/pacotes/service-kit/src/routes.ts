import { Headers, type AggregateVersion, type CommandAccepted } from '@mfp/contracts';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Actor, RequestContext } from './context.ts';
import { ConflictError, DuplicateRequestError, UnauthorizedError, ValidationError } from './errors.ts';
import {
  IDEMPOTENCY_TTL_SECONDS,
  fingerprintOf,
  type IdempotencyRecord,
  type IdempotencyStore,
} from './idempotency.ts';

/** JSON Schema (draft-07, validated by Fastify's native Ajv). */
export type JsonSchema = Readonly<Record<string, unknown>>;

export interface RouteIdentity {
  /** Service slug in the path (`family`, `nutrition`, `health`...). */
  readonly slug: string;
  readonly major: number;
  readonly name: string;
}

export const commandRoutePath = ({ slug, major, name }: RouteIdentity): string =>
  `/api/${slug}/v${major}/commands/${name}`;
export const queryRoutePath = ({ slug, major, name }: RouteIdentity): string =>
  `/api/${slug}/v${major}/queries/${name}`;

const IDEMPOTENCY_KEY_FORMAT = /^[A-Za-z0-9._:-]{8,128}$/;

export interface CommandOutput<TResult = unknown> {
  readonly aggregateId?: string;
  readonly result?: TResult;
  /** Aggregates the command changed, with their new versions (ADR-0078). */
  readonly versions?: ReadonlyArray<AggregateVersion>;
}

/** Default `200` body of a completed command (`CommandAccepted` contract). */
export const commandResponse = <TResult>(commandId: string, output: CommandOutput<TResult>): CommandAccepted<TResult> => ({
  commandId,
  status: 'completed',
  ...(output.aggregateId !== undefined ? { aggregateId: output.aggregateId } : {}),
  ...(output.result !== undefined ? { result: output.result } : {}),
  ...(output.versions !== undefined && output.versions.length > 0 ? { versions: output.versions } : {}),
});

export interface IdempotencyContext {
  readonly key: string;
  readonly scope: string;
  readonly operation: string;
  readonly fingerprint: string;
  /**
   * Builds the record to write together with the state and the outbox (`transactional` store).
   * Use the SAME `output` returned by the handler: a retry replays exactly this response.
   */
  recordFor(output: CommandOutput): IdempotencyRecord;
}

export interface CommandContext<TBody> {
  readonly actor: Actor;
  readonly body: TBody;
  readonly ctx: RequestContext;
  readonly idempotency: IdempotencyContext;
  readonly request: FastifyRequest;
}

export interface CommandDefinition<TBody, TResult> extends RouteIdentity {
  /** JSON Schema of the body (source: `codigo/contratos/<servico>/commands/<Name>.json`, ADR-0018). */
  readonly bodySchema: JsonSchema;
  readonly handler: (context: CommandContext<TBody>) => Promise<CommandOutput<TResult>>;
}

export interface QueryContext<TQuery> {
  readonly actor: Actor;
  readonly query: TQuery;
  readonly ctx: RequestContext;
  readonly request: FastifyRequest;
}

export interface QueryDefinition<TQuery, TResult> extends RouteIdentity {
  readonly querySchema: JsonSchema;
  readonly handler: (context: QueryContext<TQuery>) => Promise<TResult>;
}

const requireActor = (request: FastifyRequest): Actor => {
  if (!request.actor) throw new UnauthorizedError();
  return request.actor;
};

const replay = (record: IdempotencyRecord, fingerprint: string): IdempotencyRecord => {
  if (record.fingerprint !== fingerprint) {
    throw new ConflictError(
      'The Idempotency-Key was already used with a different command or body.',
      'idempotency-key-reuse',
    );
  }
  return record;
};

/**
 * `POST /api/<slug>/v<major>/commands/<Name>`: requires an authenticated actor and `Idempotency-Key`,
 * validates the body against the JSON Schema, replays responses of retries (same key + same body),
 * rejects reuse of the key with a different body (409) and answers `200 CommandAccepted`.
 */
export const registerCommand = <TBody, TResult>(app: FastifyInstance, def: CommandDefinition<TBody, TResult>): void => {
  const store: IdempotencyStore = app.mfp.idempotencyStore;

  app.route({
    method: 'POST',
    url: commandRoutePath(def),
    schema: { body: def.bodySchema },
    onRequest: (request, _reply, done) => {
      request.operation = def.name;
      done();
    },
    preValidation: async (request) => {
      requireActor(request);
      const key = request.headers[Headers.idempotencyKey];
      if (typeof key !== 'string' || key.length === 0) {
        throw new ValidationError('The Idempotency-Key header is required on commands.', [
          { pointer: `header:${Headers.idempotencyKey}`, detail: 'ausente' },
        ]);
      }
      if (!IDEMPOTENCY_KEY_FORMAT.test(key)) {
        throw new ValidationError('Invalid Idempotency-Key (use UUID/ULID, 8 to 128 characters).', [
          { pointer: `header:${Headers.idempotencyKey}`, detail: 'invalid format' },
        ]);
      }
    },
    handler: async (request, reply) => {
      const actor = requireActor(request);
      const key = request.headers[Headers.idempotencyKey] as string;
      const fingerprint = fingerprintOf(def.name, request.body);

      const sendRecord = (record: IdempotencyRecord) =>
        reply.status(record.status).header('idempotent-replayed', 'true').send(record.body);

      const existing = await store.find(actor.userId, key);
      if (existing) return sendRecord(replay(existing, fingerprint));

      const idempotency: IdempotencyContext = {
        key,
        scope: actor.userId,
        operation: def.name,
        fingerprint,
        recordFor: (output) => ({
          scope: actor.userId,
          key,
          operation: def.name,
          fingerprint,
          status: 200,
          body: commandResponse(key, output),
          createdAt: new Date().toISOString(),
          expiresAt: Math.floor(Date.now() / 1000) + IDEMPOTENCY_TTL_SECONDS,
        }),
      };

      try {
        const output = await def.handler({
          actor,
          body: request.body as TBody,
          ctx: request.ctx,
          idempotency,
          request,
        });
        if (store.mode === 'after-response') await store.save(idempotency.recordFor(output));
        return await reply.status(200).send(commandResponse(key, output));
      } catch (error) {
        if (error instanceof DuplicateRequestError) {
          const concurrent = await store.find(actor.userId, key);
          if (concurrent) return sendRecord(replay(concurrent, fingerprint));
        }
        throw error;
      }
    },
  });
};

/** `GET /api/<slug>/v<major>/queries/<Name>`: exige ator autenticado e valida a query string. */
export const registerQuery = <TQuery, TResult>(app: FastifyInstance, def: QueryDefinition<TQuery, TResult>): void => {
  app.route({
    method: 'GET',
    url: queryRoutePath(def),
    schema: { querystring: def.querySchema },
    onRequest: (request, _reply, done) => {
      request.operation = def.name;
      done();
    },
    preValidation: async (request) => {
      requireActor(request);
    },
    handler: async (request, reply) => {
      const actor = requireActor(request);
      const result = await def.handler({ actor, query: request.query as TQuery, ctx: request.ctx, request });
      return reply.status(200).send(result);
    },
  });
};

/** A query whose parameters do not fit a query string (ADR-0092): the same contract, with `params` in the body. */
export interface PostQueryDefinition<TQuery, TResult> extends RouteIdentity {
  readonly bodySchema: JsonSchema;
  readonly handler: (context: QueryContext<TQuery>) => Promise<TResult>;
}

/** `POST /api/<slug>/v<major>/queries/<Name>`: a query by POST. It writes nothing, so it takes no `Idempotency-Key`. */
export const registerPostQuery = <TQuery, TResult>(app: FastifyInstance, def: PostQueryDefinition<TQuery, TResult>): void => {
  app.route({
    method: 'POST',
    url: queryRoutePath(def),
    schema: { body: def.bodySchema },
    onRequest: (request, _reply, done) => {
      request.operation = def.name;
      done();
    },
    preValidation: async (request) => {
      requireActor(request);
    },
    handler: async (request, reply) => {
      const actor = requireActor(request);
      const result = await def.handler({ actor, query: request.body as TQuery, ctx: request.ctx, request });
      return reply.status(200).send(result);
    },
  });
};
