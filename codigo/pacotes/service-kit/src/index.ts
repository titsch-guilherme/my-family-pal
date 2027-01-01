// API pública de @mfp/service-kit (ADR-0033).
export { createServiceApp, type ServiceAppOptions } from './app.ts';
export { LAMBDA_OPTIONS } from './lambda.ts';
export type { Actor, ActorOrigin, ActorType, FamilyRole, LocalIdentity, RequestContext, ServiceApp, ServiceInfo, ServiceSide } from './context.ts';
export { assertFamilyAdmin, assertFamilyMember, roleInFamily } from './authz.ts';
export {
  AccountNotRegisteredError,
  ConflictError,
  DomainError,
  DuplicateRequestError,
  ERROR_TYPE_BASE,
  ForbiddenError,
  NotFoundError,
  ProjectionBehindError,
  UnauthorizedError,
  ValidationError,
  type ErrorFieldDetail,
} from './errors.ts';
export {
  IDEMPOTENCY_TTL_SECONDS,
  fingerprintOf,
  stableStringify,
  type IdempotencyRecord,
  type IdempotencyStore,
} from './idempotency.ts';
export { formatTraceparent, newSpanId, newTraceId, parseTraceparent, ulid, uuid } from './ids.ts';
export { REDACT_PATHS, createPseudonymizer } from './logging.ts';
export { METRIC_DIMENSIONS, createMetrics, noopMetrics, type MetricDimension, type MetricDimensions, type MetricUnit, type Metrics, type MetricsConfig } from './metrics.ts';
export { traceFromMessage, traceLogFields, xrayTraceId, type TraceContext } from './tracing.ts';
export {
  createEventConsumer,
  createWorker,
  type EventConsumerOptions,
  type EventScope,
  type LambdaContextLike,
  type SqsBatchResponseLike,
  type SqsEventLike,
  type Worker,
  type WorkerLogger,
  type WorkerOptions,
} from './worker.ts';
export { CLAIM_MCP_CLIENT, CLAIM_MEMBERSHIPS, CLAIM_UID, FAMILY_HEADER, buildActor, parseMemberships } from './plugins/auth-context.ts';
export { PROBLEM_CONTENT_TYPE, buildProblem, sendProblem, type ServiceProblem } from './plugins/error-handler.ts';
export {
  commandResponse,
  commandRoutePath,
  queryRoutePath,
  registerCommand,
  registerPostQuery,
  registerQuery,
  type CommandContext,
  type CommandDefinition,
  type CommandOutput,
  type IdempotencyContext,
  type JsonSchema,
  type QueryContext,
  type QueryDefinition,
  type RouteIdentity,
} from './routes.ts';
