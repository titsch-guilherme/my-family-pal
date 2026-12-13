// Trace context outside an HTTP request (ADR-0010, padroes-obrigatorios §2). W3C `traceparent` is the contract
// between components; X-Ray (Lambda Active Tracing) keeps its own id, which goes in the logs as `xray_trace_id` so a
// log line leads to the X-Ray segment of the same invocation.
import { formatTraceparent, newSpanId, newTraceId, parseTraceparent } from './ids.ts';

/** Trace context of one unit of work (request, event, trigger). */
export interface TraceContext {
  readonly traceId: string;
  /** Span of this unit of work. */
  readonly spanId: string;
  /**
   * Span of the producer of an asynchronous message: the consumer's span is linked to it, not its child (a queue in
   * between is not a synchronous call). Same `trace_id`, so one search finds the producer and its consumers.
   */
  readonly linkedSpanId: string | undefined;
  /** `traceparent` to propagate in calls and events produced by this unit of work. */
  readonly traceparent: string;
}

/** Root of the X-Ray trace of the current Lambda invocation (`_X_AMZN_TRACE_ID`), when tracing is active. */
export const xrayTraceId = (env: Readonly<Record<string, string | undefined>> = process.env): string | undefined => {
  const header = env._X_AMZN_TRACE_ID;
  if (!header) return undefined;
  const root = /(?:^|;)Root=([0-9a-fA-F-]{10,64})(?:;|$)/.exec(header);
  return root?.[1];
};

/** Continues the trace of an asynchronous message (`traceparent` of the CloudEvent), or starts one if it has none. */
export const traceFromMessage = (traceparent: string | undefined): TraceContext => {
  const parent = parseTraceparent(traceparent);
  const traceId = parent?.traceId ?? newTraceId();
  const spanId = newSpanId();
  return {
    traceId,
    spanId,
    linkedSpanId: parent?.parentSpanId,
    traceparent: formatTraceparent(traceId, spanId, parent?.flags ?? '01'),
  };
};

/** Log fields of a trace context (`trace_id`, `span_id`, `link_span_id`, `xray_trace_id`). */
export const traceLogFields = (trace: TraceContext, env?: Readonly<Record<string, string | undefined>>): Record<string, string> => {
  const xray = xrayTraceId(env);
  return {
    trace_id: trace.traceId,
    span_id: trace.spanId,
    ...(trace.linkedSpanId ? { link_span_id: trace.linkedSpanId } : {}),
    ...(xray ? { xray_trace_id: xray } : {}),
  };
};
