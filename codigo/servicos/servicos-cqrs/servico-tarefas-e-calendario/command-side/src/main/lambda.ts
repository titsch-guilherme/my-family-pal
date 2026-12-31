import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { buildApp } from './app.ts';
import { loadConfig, readSecrets } from './config.ts';
import { createContainer } from './container.ts';

// Entrada Lambda (API Gateway HTTP API, payload v2). O app é criado uma vez por instância (cold start);
// `request.awsLambda` expõe as claims do autorizador JWT ao plugin de autenticação do service-kit.
const app = buildApp(await createContainer(loadConfig(await readSecrets(process.env))));

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
