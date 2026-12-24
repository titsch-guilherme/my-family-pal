import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Lambda entry point of the commands (management HTTP API, payload v2). The app is created once per instance (cold start).
const app = buildApp(await createContainer(loadConfig(await resolveSecretVariables(process.env))), 'command');

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
