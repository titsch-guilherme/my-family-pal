import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { buildApp } from './app.ts';
import { createAwsParts } from './aws.ts';
import { isLocal, loadConfig } from './config.ts';

// Lambda entry point (HTTP API, payload v2). The app is created once per instance (cold start).
const vars = await resolveSecretVariables(process.env);
const config = loadConfig(vars);
if (isLocal(config.env)) throw new Error('SERVICE_ENV is required.');

export const handler = awsLambdaFastify(buildApp(config, createAwsParts(vars)), LAMBDA_OPTIONS);
