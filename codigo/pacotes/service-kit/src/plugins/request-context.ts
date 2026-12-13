import { Headers } from '@mfp/contracts';
import type { FastifyInstance } from 'fastify';
import type { RequestContext } from '../context.ts';
import { formatTraceparent, newSpanId, newTraceId, parseTraceparent, uuid } from '../ids.ts';
import { xrayTraceId } from '../tracing.ts';

const SAFE_ID = /^[A-Za-z0-9._:-]{1,128}$/;

interface LambdaBinding {
  readonly event?: { readonly requestContext?: { readonly requestId?: string } };
  readonly context?: { readonly awsRequestId?: string };
}

/** `xray_trace_id` of the current invocation (Lambda Active Tracing), so a log line leads to its X-Ray segment. */
const xrayField = (): { xray_trace_id?: string } => {
  const id = xrayTraceId();
  return id ? { xray_trace_id: id } : {};
};

/**
 * `X-Correlation-Id` (gerado se ausente/inválido) e W3C `traceparent` (continua o trace recebido,
 * com um novo span deste serviço). Ambos voltam na resposta e entram em todos os logs da requisição.
 */
export const installRequestContext = (app: FastifyInstance): void => {
  // Fastify exige valor inicial; `null` marca "ainda não preenchido" (preenchido no onRequest).
  app.decorateRequest('ctx', null as never);
  app.decorateRequest('actor', null as never);
  app.decorateRequest('operation', null as never);
  app.decorateRequest('errorCode', null as never);

  app.addHook('onRequest', (request, _reply, done) => {
    const incomingCorrelation = request.headers[Headers.correlationId];
    const correlationId =
      typeof incomingCorrelation === 'string' && SAFE_ID.test(incomingCorrelation) ? incomingCorrelation : uuid();
    const parent = parseTraceparent(request.headers[Headers.traceparent]);
    const traceId = parent?.traceId ?? newTraceId();
    const spanId = newSpanId();
    const ctx: RequestContext = {
      correlationId,
      traceId,
      spanId,
      parentSpanId: parent?.parentSpanId,
      traceparent: formatTraceparent(traceId, spanId, parent?.flags ?? '01'),
      startedAt: Date.now(),
    };
    request.ctx = ctx;

    const lambda = (request as unknown as { awsLambda?: LambdaBinding }).awsLambda;
    const requestId = lambda?.context?.awsRequestId ?? lambda?.event?.requestContext?.requestId ?? request.id;
    request.log = request.log.child({
      correlation_id: correlationId,
      trace_id: traceId,
      span_id: spanId,
      request_id: String(requestId),
      ...xrayField(),
    });
    done();
  });

  app.addHook('onSend', (request, reply, payload, done) => {
    // `ctx` pode faltar se a requisição falhou antes do primeiro hook (ex.: URL inválida).
    if (request.ctx) {
      void reply.header(Headers.correlationId, request.ctx.correlationId);
      void reply.header(Headers.traceparent, request.ctx.traceparent);
    }
    done(null, payload);
  });

  app.addHook('onResponse', (request, reply, done) => {
    const status = reply.statusCode;
    const operation = request.operation ?? 'unknown';
    const outcome = status < 400 ? 'ok' : status < 500 ? 'rejected' : 'error';
    request.log.info(
      { operation, outcome, status, duration_ms: request.ctx ? Date.now() - request.ctx.startedAt : undefined },
      'request completed',
    );
    // Business metrics of the command side (padroes-obrigatorios §6). Only routes registered as commands (an
    // operation name) count: health checks and unknown routes do not.
    if (app.mfp.side === 'command' && request.operation && request.method === 'POST') {
      if (outcome === 'ok') app.mfp.metrics.count('CommandAccepted', { operation });
      else if (outcome === 'rejected') app.mfp.metrics.count('CommandRejected', { operation, reason: request.errorCode ?? 'unknown' });
      else app.mfp.metrics.count('CommandFailed', { operation });
    }
    done();
  });
};
