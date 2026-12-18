import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { LAMBDA_OPTIONS, createServiceApp, registerQuery } from '../src/index.ts';

// A comma in a query string value reaches the route as typed (search for "arroz," failed in dev on 2026-12-18).
describe('LAMBDA_OPTIONS: a vírgula da query string chega à rota como texto', () => {
  const run = async (text: string) => {
    const app = createServiceApp({ service: 's', side: 'query', env: 'prod', pseudonymSecret: 'x', logLevel: 'silent' });
    registerQuery<{ text: string }, unknown>(app, {
      slug: 'demo',
      major: 1,
      name: 'Echo',
      querySchema: { type: 'object', additionalProperties: false, properties: { text: { type: 'string', minLength: 1 } } },
      handler: ({ query }) => Promise.resolve({ text: query.text }),
    });
    const handler = awsLambdaFastify(app, LAMBDA_OPTIONS) as unknown as (e: APIGatewayProxyEventV2, c: Context) => Promise<{ statusCode: number; body: string }>;
    const path = '/api/demo/v1/queries/Echo';
    const event = {
      version: '2.0',
      routeKey: `GET ${path}`,
      rawPath: path,
      rawQueryString: new URLSearchParams({ text }).toString(),
      queryStringParameters: { text },
      headers: {},
      requestContext: {
        requestId: 'r',
        http: { method: 'GET', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
        authorizer: { jwt: { claims: { 'mfp:uid': 'u-1', 'mfp:memberships': 'fam-1:member' }, scopes: [] } },
      },
      isBase64Encoded: false,
    } as unknown as APIGatewayProxyEventV2;
    return handler(event, { awsRequestId: 'l' } as Context);
  };

  it.each(['arroz,', 'arroz, branco', 'frango, peito', 'ovo ,'])('"%s" chega inteiro', async (text) => {
    const res = await run(text);
    expect(res.statusCode, res.body).toBe(200);
    expect(JSON.parse(res.body)).toEqual({ text });
  });
});
