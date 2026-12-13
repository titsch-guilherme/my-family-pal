import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { TERMS, commandUrl, makeHarness } from './helpers.ts';

describe('entrada Lambda (API Gateway HTTP API v2 + autorizador JWT)', () => {
  it('reads the user and the Google profile from the authorizer claims', async () => {
    const { app, repo } = await makeHarness();
    const handler = awsLambdaFastify(app);
    const path = commandUrl('RegisterUserAccount');
    const event = {
      version: '2.0',
      routeKey: `POST ${path}`,
      rawPath: path,
      rawQueryString: '',
      headers: { 'content-type': 'application/json', 'idempotency-key': 'key-lambda-0001' },
      requestContext: {
        requestId: 'req-1',
        http: { method: 'POST', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
        authorizer: {
          jwt: {
            claims: { 'mfp:uid': 'U-LAMBDA', email: 'ana@example.test', name: 'Ana Costa', picture: 'https://example.test/a.png' },
            scopes: [],
          },
        },
      },
      body: JSON.stringify({ termsVersion: TERMS }),
      isBase64Encoded: false,
    } as unknown as APIGatewayProxyEventV2;

    const res = (await handler(event, { awsRequestId: 'aws-1' } as Context)) as { statusCode: number; body: string };
    expect(res.statusCode).toBe(200);
    expect(repo.users.get('U-LAMBDA')).toMatchObject({
      email: 'ana@example.test',
      displayName: 'Ana Costa',
      pictureUrl: 'https://example.test/a.png',
    });
  });
});
