// Lambdas without Fastify (SQS consumers, Cognito triggers) log with the same pino configuration as the HTTP apps
// (padroes-obrigatorios §1) and process event batches with the same trace and metric rules (§2, §6).
import type { CloudEvent } from '@mfp/contracts';
import { pino, type Logger } from 'pino';
import type { ServiceSide } from './context.ts';
import { buildLoggerOptions, createPseudonymizer } from './logging.ts';
import { createMetrics, type Metrics } from './metrics.ts';
import { traceFromMessage, traceLogFields, type TraceContext } from './tracing.ts';

export type WorkerLogger = Logger;

export interface WorkerOptions {
  /** Component name in the logs (`servico-identidade-familia-projector`). */
  readonly service: string;
  readonly side: ServiceSide;
  readonly env: string;
  readonly version?: string;
  readonly logLevel?: string;
  /** Log and EMF destination (tests); stdout by default. */
  readonly stream?: { write(line: string): void };
  /** HMAC key of `family_hash` / `actor_hash`. Required in prod, like the HTTP apps. */
  readonly pseudonymSecret?: string;
  /** Default `MyFamilyPal/<service>` without the worker suffix: pass the service name. */
  readonly metricsService?: string;
  readonly metrics?: Metrics;
}

export interface Worker {
  readonly log: WorkerLogger;
  readonly metrics: Metrics;
  /** Same numbers of every service under one name, for an alarm of the whole environment (ADR-0073). */
  readonly totals: Metrics;
  readonly pseudonymize: (value: string) => string;
}

export const createWorker = (options: WorkerOptions): Worker => {
  const isProd = options.env === 'prod';
  if (isProd && !options.pseudonymSecret) throw new Error('pseudonymSecret é obrigatório em prod.');
  const { stream, ...loggerOptions } = buildLoggerOptions({
    service: options.service,
    side: options.side,
    env: options.env,
    version: options.version ?? 'dev',
    level: options.logLevel ?? (isProd ? 'info' : 'debug'),
    stream: options.stream,
  }) as Record<string, unknown> & { stream?: { write(line: string): void } };
  const log = stream ? pino(loggerOptions, stream) : pino(loggerOptions);
  const toStream = options.stream ? { stream: options.stream } : {};
  return {
    log,
    totals: createMetrics({ namespace: 'MyFamilyPal', service: 'all', env: options.env, ...toStream }),
    metrics:
      options.metrics ??
      createMetrics({ service: options.metricsService ?? options.service, env: options.env, ...toStream }),
    pseudonymize: createPseudonymizer(options.pseudonymSecret ?? 'local-dev-secret'),
  };
};

/** Subset of the Lambda `SQSEvent` (no @types/aws-lambda in production code). */
export interface SqsEventLike {
  readonly Records: ReadonlyArray<{ readonly messageId: string; readonly body: string }>;
}
export interface SqsBatchResponseLike {
  readonly batchItemFailures: ReadonlyArray<{ readonly itemIdentifier: string }>;
}
export interface LambdaContextLike {
  readonly awsRequestId?: string;
}

/** What one event's handler receives besides the event: its logger (with trace and ids) and trace context. */
export interface EventScope {
  readonly log: WorkerLogger;
  readonly trace: TraceContext;
}

export interface EventConsumerOptions {
  readonly worker: Worker;
  /** Projection or consumer name: `operation` in the logs and `projection` dimension of the metrics. */
  readonly projection: string;
  /** Turns the SQS body into the CloudEvent (throws when it is not one). */
  readonly parse: (body: string) => CloudEvent;
  /** `familyid` of events that belong to no family (not pseudonymized). */
  readonly noFamily?: string;
  readonly now?: () => number;
}

/**
 * SQS consumer of CloudEvents. Per message: continues the producer's trace (linked span), logs one line with the
 * outcome (no payload, no exception message: they may carry user data), publishes `ProjectionLagSeconds` (event time to
 * processed) and, on failure, `ProjectionFailed` and the message in `batchItemFailures` (retries, then the DLQ). The
 * function itself succeeds then, and `AWS/Lambda Errors` does not see it: `EventFailed` counts it for the environment.
 */
export const createEventConsumer =
  <TOutcome extends string | void>(options: EventConsumerOptions, handle: (event: CloudEvent, scope: EventScope) => Promise<TOutcome>) =>
  async (event: SqsEventLike, context?: LambdaContextLike): Promise<SqsBatchResponseLike> => {
    const { worker, projection } = options;
    const now = options.now ?? Date.now;
    const failures: Array<{ itemIdentifier: string }> = [];
    for (const record of event.Records) {
      const base = worker.log.child({
        operation: projection,
        message_id: record.messageId,
        ...(context?.awsRequestId ? { request_id: context.awsRequestId } : {}),
      });
      let log = base;
      try {
        const cloudEvent = options.parse(record.body);
        const trace = traceFromMessage(cloudEvent.traceparent);
        const familyHash = cloudEvent.familyid && cloudEvent.familyid !== options.noFamily ? worker.pseudonymize(cloudEvent.familyid) : undefined;
        log = base.child({
          ...traceLogFields(trace),
          event_type: cloudEvent.type,
          event_id: cloudEvent.id,
          correlation_id: cloudEvent.correlationid,
          ...(familyHash ? { family_hash: familyHash } : {}),
        });
        const result = await handle(cloudEvent, { log, trace });
        const produced = Date.parse(cloudEvent.time);
        const lagSeconds = Number.isFinite(produced) ? Math.max(0, (now() - produced) / 1000) : undefined;
        // `skipped`: the read model already had it, from an earlier delivery, and this one says nothing about the wait.
        if (lagSeconds !== undefined && result !== 'skipped') worker.metrics.record('ProjectionLagSeconds', lagSeconds, 'Seconds', { projection });
        log.info({ outcome: 'ok', ...(result ? { result } : {}), lag_seconds: lagSeconds }, 'event processed');
      } catch (error) {
        log.error({ outcome: 'error', error_code: error instanceof Error ? error.name : 'unknown' }, 'event failed');
        worker.metrics.count('ProjectionFailed', { projection });
        worker.totals.count('EventFailed');
        failures.push({ itemIdentifier: record.messageId });
      }
    }
    return { batchItemFailures: failures };
  };
