import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { buildApp } from './app.ts';
import { loadConfig, SECRET_VARIABLES } from './config.ts';
import { createContainer } from './container.ts';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';

// Entrada Lambda (API Gateway HTTP API, payload v2). O app é criado uma vez por instância (cold start);
// `request.awsLambda` expõe as claims do autorizador JWT ao plugin de autenticação do service-kit.
const app = buildApp(await createContainer(loadConfig(await resolveSecretVariables(process.env, SECRET_VARIABLES))));

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
