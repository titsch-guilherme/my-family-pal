import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';

// Lambda entry point of the read API (API Gateway HTTP API, payload v2). The app is created once per instance;
// `request.awsLambda` exposes the JWT authorizer claims to the service-kit authentication plugin.
const app = buildApp(await createContainer(loadConfig(await resolveSecretVariables(process.env))));

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);

// The routes and their schemas are compiled in the init, which runs at full CPU: left to the first request, they made it
// wait for most of a second more (DIV-2930). After the handler, which decorates the request.
await app.ready();
