import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';

// Entrada Lambda da API de leitura (API Gateway HTTP API, payload v2). O app é criado uma vez por instância;
// `request.awsLambda` expõe as claims do autorizador JWT ao plugin de autenticação do service-kit.
const app = buildApp(await createContainer(loadConfig(await resolveSecretVariables(process.env))));

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);

// The routes and their schemas are compiled in the init, which runs at full CPU: left to the first request, they made it
// wait for hundreds of milliseconds more (DIV-2935). After the handler, which decorates the request.
await app.ready();
