import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';

/** Written by scripts/build.ts: a tool whose operation has no service yet is not listed (ADR-0067). */
declare const IMPLEMENTED_OPERATIONS: readonly string[];

// Lambda entry point (management HTTP API, payload v2). The app is created once per instance (cold start).
const app = buildApp(loadConfig(await resolveSecretVariables(process.env)), { operations: IMPLEMENTED_OPERATIONS });

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
