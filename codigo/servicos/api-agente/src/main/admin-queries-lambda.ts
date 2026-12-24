import awsLambdaFastify from '@fastify/aws-lambda';
import { LAMBDA_OPTIONS } from '@mfp/service-kit';
import { buildAdminApp } from './admin-app.ts';
import { awsAdminContainer } from './admin-aws.ts';

// Lambda of the management queries (management HTTP API of the backoffice, payload v2).
export const handler = awsLambdaFastify(buildAdminApp(await awsAdminContainer(), 'query'), LAMBDA_OPTIONS);
