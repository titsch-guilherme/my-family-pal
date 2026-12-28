import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { IdempotencyStore } from './idempotency.ts';
import type { Metrics } from './metrics.ts';

/** `agent`: the api-agente, a single HTTP app that is neither side of a CQRS service (ADR-0033). */
export type ServiceSide = 'command' | 'query' | 'agent';
export type ActorType = 'user' | 'assistant' | 'admin' | 'system';
export type FamilyRole = 'admin' | 'member' | 'dependent';

/** Quem está agindo, derivado das claims do autorizador JWT (dicas assinadas; a decisão final é do serviço). */
export interface Actor {
  readonly userId: string;
  /** Família ativa: `X-Family-Id` validado contra as pertenças, ou a única pertença. */
  readonly familyId: string | undefined;
  /** Papéis na família ativa (vazio se não houver família ativa). */
  readonly roles: ReadonlyArray<FamilyRole>;
  /** Todas as pertenças `familyId -> papel` presentes no token. */
  readonly memberships: Readonly<Record<string, FamilyRole>>;
  readonly type: ActorType;
  /** Channel that acts for the person, from a signed claim: only the token of the MCP server of the members has it (ADR-0084). */
  readonly origin?: ActorOrigin | undefined;
}

export interface ActorOrigin {
  readonly via: 'mcp';
  /** Name of the AI client, such as `Claude`. */
  readonly client: string;
}

/** Contexto de correlação da requisição (W3C Trace Context + X-Correlation-Id). */
export interface RequestContext {
  readonly correlationId: string;
  readonly traceId: string;
  /** Span deste serviço (novo por requisição). */
  readonly spanId: string;
  readonly parentSpanId: string | undefined;
  /** `traceparent` a propagar para chamadas e eventos produzidos nesta requisição. */
  readonly traceparent: string;
  readonly startedAt: number;
}

/**
 * Identity of a request that did not come through the API Gateway JWT authorizer: only the local composition root
 * (`@mfp/service-kit/local`, used by `server.ts` and the tests) provides one. The Lambda entry points never import it,
 * so the artifacts of dev and prod have no way to accept an identity outside the signed claims (ADR-0067).
 */
export interface LocalIdentity {
  /** Actor of the request, or `undefined` (401 on protected routes). */
  actor(request: FastifyRequest, requestedFamilyId: string | undefined): Actor | undefined;
  /** Profile claims (`email`, `name`, `picture`, `authTime`) of the request, when the local edge sends them. */
  profileClaims(request: FastifyRequest): Readonly<Record<string, unknown>> | undefined;
}

export interface ServiceInfo {
  readonly service: string;
  readonly side: ServiceSide;
  readonly env: string;
  readonly version: string;
  readonly idempotencyStore: IdempotencyStore;
  /** Local identity (local and test only); always `undefined` in the AWS composition. */
  readonly localIdentity: LocalIdentity | undefined;
  readonly pseudonymize: (value: string) => string;
  /** EMF metrics of the service (ADR-0011); `CommandAccepted`/`CommandRejected` are published by the kit. */
  readonly metrics: Metrics;
}

declare module 'fastify' {
  interface FastifyRequest {
    ctx: RequestContext;
    actor: Actor | undefined;
    /** Operação lógica (ex.: `CreateItem`), definida pelo helper de rota; vai para o access log. */
    operation: string | undefined;
    /** Stable error code of a rejected/failed request (set by the error handler; `reason` of `CommandRejected`). */
    errorCode: string | undefined;
  }
  interface FastifyInstance {
    mfp: ServiceInfo;
  }
}

export type ServiceApp = FastifyInstance;
