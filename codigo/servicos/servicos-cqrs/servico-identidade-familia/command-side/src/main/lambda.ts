import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';
import { withSecrets } from './secrets.ts';
import { resolveSecretVariables } from '@mfp/service-kit/secrets';

// Lambda entry point (API Gateway HTTP API, payload v2). The app is created once per instance (cold start);
// `request.awsLambda` exposes the JWT authorizer claims to the service-kit authentication plugin.
const app = buildApp(await createContainer(await withSecrets(loadConfig(await resolveSecretVariables(process.env)))));

export const handler = awsLambdaFastify(app, LAMBDA_OPTIONS);
