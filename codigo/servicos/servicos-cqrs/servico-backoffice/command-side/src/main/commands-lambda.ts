import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { DEFAULT_SECRET_VARIABLES, resolveSecretVariables } from '@mfp/service-kit/secrets';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';

// Lambda entry point of the commands (management HTTP API, payload v2). The app is created once per instance (cold start).
const vars = await resolveSecretVariables(process.env, [...DEFAULT_SECRET_VARIABLES, 'TEST_OPERATOR_KEY']);
const app = buildApp(await createContainer(loadConfig(vars)), 'command');

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
