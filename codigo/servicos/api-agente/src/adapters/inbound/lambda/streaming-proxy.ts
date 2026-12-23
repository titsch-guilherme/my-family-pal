import { once } from 'node:events';
import type { Readable, Writable } from 'node:stream';
import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS, type ServiceApp } from '@mfp/service-kit';
import type { APIGatewayProxyEvent, Context } from 'aws-lambda';

export interface StreamedResponse {
  /** Status and headers, sent by API Gateway before the first piece of the body. */
  readonly meta: Record<string, unknown>;
  readonly stream: Readable;
}

export type StreamingProxy = (event: APIGatewayProxyEvent, context: Context) => Promise<StreamedResponse>;

/** The types of `@fastify/aws-lambda` do not know the answer of `payloadAsStream`. */
export const createStreamingProxy = (app: ServiceApp): StreamingProxy =>
  awsLambdaFastify(app, { ...LAMBDA_OPTIONS, payloadAsStream: true }) as unknown as StreamingProxy;

/**
 * Sends the body as it is produced and resolves only when it ends, even if the person leaves in the middle: the answer
 * goes on (RN-IA-CONVERSA-017) and the function would be frozen before storing it if the invocation ended earlier.
 */
export const relay = async (body: Readable, response: Writable): Promise<void> => {
  const left = new Promise<void>((resolve) => response.once('close', resolve).once('error', () => resolve()));
  let listening = true;
  void left.then(() => (listening = false));
  for await (const piece of body) {
    if (listening && !response.write(piece)) await Promise.race([once(response, 'drain').catch(() => undefined), left]);
  }
  if (listening) await Promise.race([new Promise<void>((resolve) => response.end(() => resolve())), left]);
};

const EXPOSED_HEADERS = 'x-correlation-id, traceparent, retry-after';

/** The web-app calls this API from another origin, and a proxy integration has to answer with the CORS headers itself. */
export const allowOrigins = (app: ServiceApp, origins: string): void => {
  const allowed = new Set(origins.split(',').filter(Boolean));
  app.addHook('onRequest', async ({ headers: { origin } }, reply) => {
    reply.header('vary', 'Origin');
    if (origin && allowed.has(origin)) reply.header('access-control-allow-origin', origin).header('access-control-expose-headers', EXPOSED_HEADERS);
  });
};
