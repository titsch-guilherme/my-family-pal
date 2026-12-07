import awsLambdaFastify from '@fastify/aws-lambda';
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { API_MAJOR, SERVICE_SLUG } from '../src/service-info.ts';
import { FAMILY, KEY, makeApp } from './helpers.ts';

describe('entrada Lambda (API Gateway HTTP API v2 + autorizador JWT)', () => {
  it('lê as claims do autorizador e executa o command', async () => {
    const { app, items } = await makeApp();
    const handler = awsLambdaFastify(app);
    const path = `/api/${SERVICE_SLUG}/v${API_MAJOR}/commands/CreateItem`;
    const event = {
      version: '2.0',
      routeKey: `POST ${path}`,
      rawPath: path,
      rawQueryString: '',
      headers: { 'content-type': 'application/json', 'idempotency-key': KEY },
      requestContext: {
        requestId: 'req-1',
        http: { method: 'POST', path, sourceIp: '203.0.113.9', protocol: 'HTTP/1.1', userAgent: 't' },
        authorizer: { jwt: { claims: { 'mfp:uid': 'user-9', 'mfp:memberships': `${FAMILY}:member` }, scopes: [] } },
      },
      body: JSON.stringify({ familyId: FAMILY, name: 'Feijão' }),
      isBase64Encoded: false,
    } as unknown as APIGatewayProxyEventV2;

    const res = (await handler(event, { awsRequestId: 'aws-1' } as Context)) as { statusCode: number; body: string };
    expect(res.statusCode).toBe(200);
    expect([...items.items.values()][0]).toMatchObject({ createdBy: 'user-9', name: 'Feijão' });
  });
});
