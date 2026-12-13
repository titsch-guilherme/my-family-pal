import awsLambdaFastify from '@fastify/aws-lambda';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { createContainer } from './container.ts';
import { withTestAccountKey } from './secrets.ts';

// Lambda entry point (API Gateway HTTP API, payload v2). The app is created once per instance (cold start);
// `request.awsLambda` exposes the JWT authorizer claims to the service-kit authentication plugin.
const app = buildApp(await createContainer(await withTestAccountKey(loadConfig(process.env))));

export const handler = awsLambdaFastify(app);
