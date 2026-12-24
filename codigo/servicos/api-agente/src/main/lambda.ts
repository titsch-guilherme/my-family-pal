import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import type { APIGatewayProxyEvent } from 'aws-lambda';
import { allowOrigins, createStreamingProxy, relay } from '../adapters/inbound/lambda/streaming-proxy.ts';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Entry point of plan B of ADR-0007: Lambda behind an API Gateway REST API with response streaming, with the same app of
// the container (`runtime.ts`).
const app = buildApp(await createContainer(loadConfig(await resolveSecretVariables(process.env))));
allowOrigins(app, process.env.ALLOWED_ORIGINS ?? '');
const proxy = createStreamingProxy(app);
await app.ready();

export const handler = awslambda.streamifyResponse<APIGatewayProxyEvent>(async (event, responseStream, context) => {
  const { meta, stream } = await proxy(event, context);
  await relay(stream, awslambda.HttpResponseStream.from(responseStream, meta));
});
