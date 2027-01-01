// Observability of the services (ADR-0010, ADR-0011, ADR-0014; padroes-obrigatorios §1-§6, §7 "teste de formato" and
// "teste automatizado de redação").
import type { CloudEvent } from '@mfp/contracts';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DomainError,
  createEventConsumer,
  createMetrics,
  createServiceApp,
  createWorker,
  registerCommand,
  traceFromMessage,
  xrayTraceId,
} from '../src/index.ts';
import { InMemoryIdempotencyStore, devHeaderIdentity } from '../src/local/index.ts';

type Line = Record<string, unknown> & { _aws?: { CloudWatchMetrics: Array<{ Namespace: string; Dimensions: string[][]; Metrics: Array<{ Name: string; Unit: string }> }> } };

const sink = () => {
  const lines: Line[] = [];
  return { lines, stream: { write: (line: string) => void lines.push(JSON.parse(line) as Line) } };
};
const metricLines = (lines: Line[]) => lines.filter((l) => l._aws);
const logLines = (lines: Line[]) => lines.filter((l) => !l._aws);

const TRACE = '4bf92f3577b34da6a3ce929d0e0e4736';
const PARENT = '00f067aa0ba902b7';
const FAMILY = '01JF8Y0000000000000000FAM1';

describe('EMF metrics (ADR-0011)', () => {
  it('writes one EMF document with namespace, fixed dimensions and the value', () => {
    const { lines, stream } = sink();
    createMetrics({ service: 'servico-demo', env: 'dev', stream, now: () => 1_700_000_000_000 }).count('CommandAccepted', { operation: 'CreateThing' });
    expect(lines).toEqual([
      {
        _aws: {
          Timestamp: 1_700_000_000_000,
          CloudWatchMetrics: [
            { Namespace: 'MyFamilyPal/servico-demo', Dimensions: [['service', 'env', 'operation']], Metrics: [{ Name: 'CommandAccepted', Unit: 'Count' }] },
          ],
        },
        service: 'servico-demo',
        env: 'dev',
        operation: 'CreateThing',
        CommandAccepted: 1,
      },
    ]);
  });

  it('refuses a dimension outside the allowlist (no user or family ids as dimensions)', () => {
    const metrics = createMetrics({ service: 's', env: 'dev', stream: { write() {} } });
    expect(() => metrics.count('X', { familyId: FAMILY } as never)).toThrow(/not allowed/);
  });

  it('folds a dimension value that is not a code to "other"', () => {
    const { lines, stream } = sink();
    createMetrics({ service: 's', env: 'dev', stream }).count('CommandRejected', { operation: 'CreateThing', reason: 'joao@example.com tried' });
    expect(lines[0]?.reason).toBe('other');
  });

  it('is off outside Lambda when no stream is given', () => {
    const previous = process.env.AWS_LAMBDA_FUNCTION_NAME;
    delete process.env.AWS_LAMBDA_FUNCTION_NAME;
    const writes: string[] = [];
    const original = process.stdout.write.bind(process.stdout);
    process.stdout.write = ((chunk: string) => (writes.push(chunk), true)) as typeof process.stdout.write;
    try {
      createMetrics({ service: 's', env: 'local' }).count('CommandAccepted');
    } finally {
      process.stdout.write = original;
      if (previous !== undefined) process.env.AWS_LAMBDA_FUNCTION_NAME = previous;
    }
    expect(writes).toEqual([]);
  });
});

describe('trace context (ADR-0010)', () => {
  it('reads the X-Ray root of the invocation', () => {
    expect(xrayTraceId({ _X_AMZN_TRACE_ID: 'Root=1-5759e988-bd862e3fe1be46a994272793;Parent=53995c3f42cd8ad8;Sampled=1' })).toBe(
      '1-5759e988-bd862e3fe1be46a994272793',
    );
    expect(xrayTraceId({})).toBeUndefined();
  });

  it('continues the producer trace of a message with a linked span', () => {
    const trace = traceFromMessage(`00-${TRACE}-${PARENT}-01`);
    expect(trace.traceId).toBe(TRACE);
    expect(trace.linkedSpanId).toBe(PARENT);
    expect(trace.spanId).not.toBe(PARENT);
    expect(trace.traceparent).toBe(`00-${TRACE}-${trace.spanId}-01`);
  });

  it('starts a trace when the message has none', () => {
    const trace = traceFromMessage(undefined);
    expect(trace.traceId).toMatch(/^[0-9a-f]{32}$/);
    expect(trace.linkedSpanId).toBeUndefined();
  });
});

describe('HTTP app logs and command metrics', () => {
  afterEach(() => {
    delete process.env._X_AMZN_TRACE_ID;
  });

  const build = (service = 'servico-demo') => {
    const { lines, stream } = sink();
    const app = createServiceApp({ service, side: 'command', env: 'test', logStream: stream, pseudonymSecret: 'segredo', idempotencyStore: new InMemoryIdempotencyStore(), localIdentity: devHeaderIdentity });
    registerCommand<{ familyId: string; name: string }, { name: string }>(app, {
      slug: 'demo',
      major: 1,
      name: 'CreateThing',
      bodySchema: {
        type: 'object',
        additionalProperties: false,
        required: ['familyId', 'name'],
        properties: { familyId: { type: 'string' }, name: { type: 'string', maxLength: 20 } },
      },
      handler: ({ body }) => {
        if (body.name === 'boom') throw new Error('failure with user data: joao@example.com');
        if (body.name === 'multi') throw new Error('failure\nwith user data on line 2: maria@example.com');
        if (body.name === 'rule') throw new DomainError('thing-rule', 'regra violada');
        return Promise.resolve({ aggregateId: 'thing-1', result: { name: body.name } });
      },
    });
    const send = (name: string) =>
      app.inject({
        method: 'POST',
        url: '/api/demo/v1/commands/CreateThing',
        headers: {
          'x-dev-actor': JSON.stringify({ userId: 'user-1', memberships: { [FAMILY]: 'admin' } }),
          'idempotency-key': crypto.randomUUID(),
          traceparent: `00-${TRACE}-${PARENT}-01`,
        },
        payload: { familyId: FAMILY, name },
      });
    return { app, lines, send };
  };

  it('every log line has the mandatory fields, the X-Ray id and pseudonymized ids only', async () => {
    process.env._X_AMZN_TRACE_ID = 'Root=1-5759e988-bd862e3fe1be46a994272793;Sampled=1';
    const { lines, send } = build();
    await send('ok');
    const completed = logLines(lines).find((l) => l.message === 'request completed');
    expect(completed).toMatchObject({
      level: 'INFO',
      service: 'servico-demo',
      env: 'test',
      version: 'dev',
      trace_id: TRACE,
      operation: 'CreateThing',
      outcome: 'ok',
      xray_trace_id: '1-5759e988-bd862e3fe1be46a994272793',
    });
    for (const key of ['timestamp', 'span_id', 'request_id', 'actor_hash']) expect(completed).toHaveProperty(key);
    expect(JSON.stringify(lines)).not.toContain('user-1');
  });

  it('publishes CommandAccepted, CommandRejected with the error code and CommandFailed', async () => {
    const { lines, send } = build();
    await send('ok');
    await send('rule');
    await send('boom');
    const metrics = metricLines(lines).map((l) => ({ name: l._aws?.CloudWatchMetrics[0]?.Metrics[0]?.Name, operation: l.operation, reason: l.reason }));
    expect(metrics).toEqual([
      { name: 'CommandAccepted', operation: 'CreateThing', reason: undefined },
      { name: 'CommandRejected', operation: 'CreateThing', reason: 'thing-rule' },
      { name: 'CommandFailed', operation: 'CreateThing', reason: undefined },
    ]);
  });

  it('an unhandled error logs its type and frames, never its message', async () => {
    const { lines, send } = build();
    const response = await send('boom');
    expect(response.statusCode).toBe(500);
    const error = logLines(lines).find((l) => l.message === 'unhandled error');
    expect(error).toMatchObject({ level: 'ERROR', error_code: 'internal-error', error_type: 'Error', trace_id: TRACE });
    expect(JSON.stringify(lines)).not.toContain('joao@example.com');
  });

  it('a multi-line error message stays out of the logged stack (only the "at" frames)', async () => {
    const { lines, send } = build();
    expect((await send('multi')).statusCode).toBe(500);
    const error = logLines(lines).find((l) => l.message === 'unhandled error');
    expect(String(error?.stack)).toMatch(/^\s+at /);
    expect(JSON.stringify(lines)).not.toContain('maria@example.com');
  });

  it('the -command/-query side suffix stays out of the metrics namespace (the one the dashboards read)', async () => {
    const { lines, send } = build('servico-demo-command');
    await send('ok');
    const metric = metricLines(lines)[0];
    expect(metric?._aws?.CloudWatchMetrics[0]?.Namespace).toBe('MyFamilyPal/servico-demo');
    expect(metric?.service).toBe('servico-demo');
  });
});

describe('event consumer (SQS -> projection)', () => {
  const event = (overrides: Partial<CloudEvent> = {}): CloudEvent => ({
    specversion: '1.0',
    id: 'evt-1',
    source: 'mfp/servico-demo',
    type: 'mfp.demo.ThingCreated.v1',
    time: '2026-12-13T00:00:00.000Z',
    datacontenttype: 'application/json',
    familyid: FAMILY,
    aggregateid: 'thing-1',
    correlationid: 'corr-1',
    actortype: 'user',
    traceparent: `00-${TRACE}-${PARENT}-01`,
    data: { name: 'Pedro', email: 'pedro@example.com' },
    ...overrides,
  });

  const build = (handle: (e: CloudEvent) => Promise<string>) => {
    const { lines, stream } = sink();
    const worker = createWorker({ service: 'servico-demo-projector', side: 'query', env: 'test', stream, metricsService: 'servico-demo', pseudonymSecret: 'segredo' });
    const consumer = createEventConsumer(
      { worker, projection: 'things', parse: (body) => JSON.parse(body) as CloudEvent, now: () => Date.parse('2026-12-13T00:00:01.500Z') },
      (e) => handle(e),
    );
    return { lines, consumer };
  };

  it('logs each event with the producer trace, linked span and family hash, and publishes the projection lag', async () => {
    const { lines, consumer } = build(async () => 'applied');
    const out = await consumer({ Records: [{ messageId: 'm-1', body: JSON.stringify(event()) }] }, { awsRequestId: 'req-1' });
    expect(out.batchItemFailures).toEqual([]);
    const processed = logLines(lines).find((l) => l.message === 'event processed');
    expect(processed).toMatchObject({
      service: 'servico-demo-projector',
      operation: 'things',
      outcome: 'ok',
      result: 'applied',
      trace_id: TRACE,
      link_span_id: PARENT,
      request_id: 'req-1',
      message_id: 'm-1',
      event_type: 'mfp.demo.ThingCreated.v1',
      lag_seconds: 1.5,
    });
    expect(processed?.family_hash).toMatch(/^[0-9a-f]{16}$/);
    const lag = metricLines(lines)[0];
    expect(lag).toMatchObject({ _aws: { CloudWatchMetrics: [{ Namespace: 'MyFamilyPal/servico-demo' }] }, projection: 'things', ProjectionLagSeconds: 1.5 });
    const all = JSON.stringify(lines);
    for (const forbidden of [FAMILY, 'Pedro', 'pedro@example.com']) expect(all).not.toContain(forbidden);
  });

  it('an event the projection already had, from its earlier copy, does not count in the lag (ADR-0019)', async () => {
    const { lines, consumer } = build(async () => 'skipped');
    await consumer({ Records: [{ messageId: 'm-1', body: JSON.stringify(event()) }] });
    expect(logLines(lines).find((l) => l.message === 'event processed')).toMatchObject({ result: 'skipped', lag_seconds: 1.5 });
    expect(metricLines(lines)).toEqual([]);
  });

  it('a failure goes back to the queue, is counted and logs no exception message', async () => {
    const { lines, consumer } = build(async () => {
      throw new TypeError('cannot project Pedro');
    });
    const out = await consumer({ Records: [{ messageId: 'm-1', body: JSON.stringify(event()) }, { messageId: 'm-2', body: 'not json' }] });
    expect(out.batchItemFailures).toEqual([{ itemIdentifier: 'm-1' }, { itemIdentifier: 'm-2' }]);
    expect(logLines(lines).filter((l) => l.message === 'event failed').map((l) => l.error_code)).toEqual(['TypeError', 'SyntaxError']);
    expect(metricLines(lines).flatMap((l) => l.ProjectionFailed ?? [])).toEqual([1, 1]);
    // One name for the whole environment: the function did not fail, so only this tells the alarm (ADR-0073).
    const totals = metricLines(lines).filter((l) => l.EventFailed === 1);
    expect(totals).toHaveLength(2);
    expect(totals[0]).toMatchObject({ service: 'all', _aws: { CloudWatchMetrics: [{ Namespace: 'MyFamilyPal', Dimensions: [['service', 'env']] }] } });
    expect(JSON.stringify(lines)).not.toContain('Pedro');
  });

  it('a worker refuses to start in prod without the pseudonym secret', () => {
    expect(() => createWorker({ service: 's', side: 'query', env: 'prod' })).toThrow(/pseudonymSecret/);
  });
});
